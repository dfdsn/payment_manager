import { ComponentFixture, TestBed } from '@angular/core/testing';
import { detectImageType, formatSize, ImageCaptureComponent } from './image-capture.component';

const JPEG = [0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function file(bytes: number[], name: string, type: string, extra = 0): File {
  return new File([new Uint8Array(bytes), new Uint8Array(extra)], name, { type });
}

describe('ImageCaptureComponent', () => {
  let fixture: ComponentFixture<ImageCaptureComponent>;
  let component: ImageCaptureComponent;
  let element: HTMLElement;
  let created: string[];
  let revoked: string[];

  beforeEach(async () => {
    created = []; revoked = [];
    let n = 0;
    vi.spyOn(URL, 'createObjectURL').mockImplementation(() => { const url = `blob:preview-${++n}`; created.push(url); return url; });
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(url => { revoked.push(url); });
    await TestBed.configureTestingModule({ imports: [ImageCaptureComponent] }).compileComponents();
    fixture = TestBed.createComponent(ImageCaptureComponent);
    component = fixture.componentInstance;
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => vi.restoreAllMocks());

  const input = (id: 'camera' | 'gallery') =>
    element.querySelector<HTMLInputElement>(`[data-testid="image-capture-${id}-input"]`)!;

  async function choose(which: 'camera' | 'gallery', chosen: File | null) {
    const target = input(which);
    Object.defineProperty(target, 'files', { configurable: true, value: chosen ? [chosen] : [] });
    await component.picked({ target } as unknown as Event);
    fixture.detectChanges();
  }

  function loadPreview() {
    element.querySelector('img')!.dispatchEvent(new Event('load'));
    fixture.detectChanges();
  }

  it('asks for nothing when it opens: camera input uses the browser camera, gallery input has no capture', () => {
    const media = { getUserMedia: vi.fn() };
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: media });
    expect(input('camera').getAttribute('capture')).toBe('environment');
    expect(input('camera').accept).toBe('image/*');
    expect(input('gallery').hasAttribute('capture')).toBe(false);
    expect(input('gallery').accept).toContain('image/jpeg');
    expect(input('gallery').accept).toContain('image/png');
    expect(media.getUserMedia).not.toHaveBeenCalled();
    expect(element.querySelector('[data-testid="image-capture-preview"]')).toBeNull();
    expect(element.textContent).toContain('Se a câmera não abrir ou o acesso for negado, use “Escolher da galeria”.');
  });

  it('opens the camera or the gallery only when the matching button is pressed', () => {
    const camera = vi.spyOn(input('camera'), 'click').mockImplementation(() => undefined);
    const gallery = vi.spyOn(input('gallery'), 'click').mockImplementation(() => undefined);
    element.querySelector<HTMLButtonElement>('[data-testid="image-capture-camera"]')!.click();
    expect(camera).toHaveBeenCalledTimes(1);
    expect(gallery).not.toHaveBeenCalled();
    element.querySelector<HTMLButtonElement>('[data-testid="image-capture-gallery"]')!.click();
    expect(gallery).toHaveBeenCalledTimes(1);
  });

  it('shows the photo and emits it only after the preview loaded and the member confirmed', async () => {
    const emitted: File[] = [];
    component.imageConfirmed.subscribe(f => emitted.push(f));
    const photo = file(JPEG, '1701.jpg', 'image/jpeg', 2 * 1024 * 1024);
    await choose('camera', photo);
    const preview = element.querySelector('[data-testid="image-capture-preview"]')!;
    expect(preview.querySelector('img')!.getAttribute('src')).toBe('blob:preview-1');
    expect(preview.querySelector('img')!.getAttribute('alt')).toBe('Prévia de 1701.jpg');
    expect(preview.textContent).toContain('1701.jpg · 2,0 MB');
    const confirm = element.querySelector<HTMLButtonElement>('[data-testid="image-capture-confirm"]')!;
    expect(confirm.disabled).toBe(true);
    component.confirm();
    expect(emitted).toEqual([]);
    loadPreview();
    expect(confirm.disabled).toBe(false);
    confirm.click();
    expect(emitted).toEqual([photo]);
    // The preview stays until the parent says it is done, so a failed upload does not lose the photo.
    expect(element.querySelector('[data-testid="image-capture-preview"]')).not.toBeNull();
    component.reset();
    fixture.detectChanges();
    expect(element.querySelector('[data-testid="image-capture-preview"]')).toBeNull();
    expect(revoked).toEqual(['blob:preview-1']);
  });

  it('accepts a PNG from the gallery and replaces the previous choice, releasing its preview', async () => {
    await choose('camera', file(JPEG, 'a.jpg', 'image/jpeg'));
    await choose('gallery', file(PNG, 'b.png', 'image/png'));
    expect(element.textContent).toContain('b.png');
    expect(element.textContent).not.toContain('a.jpg');
    expect(revoked).toEqual(['blob:preview-1']);
  });

  it('keeps the current image when the camera or gallery is cancelled', async () => {
    await choose('gallery', file(PNG, 'b.png', 'image/png'));
    await choose('camera', null);
    expect(element.textContent).toContain('b.png');
    expect(element.querySelector('[data-testid="image-capture-error"]')).toBeNull();
    expect(input('camera').value).toBe('');
  });

  it.each([
    ['empty', file([], 'vazia.jpg', 'image/jpeg'), 'A imagem está vazia.'],
    ['HEIC renamed to .jpg', file([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70], 'foto.jpg', 'image/jpeg'), 'Somente imagens JPG ou PNG'],
    ['PDF from the gallery', file([0x25, 0x50, 0x44, 0x46, 0x2d], 'conta.pdf', 'application/pdf'), 'Somente imagens JPG ou PNG'],
  ])('rejects %s with a clear message and no preview', async (_label, chosen, message) => {
    const emitted: File[] = [];
    component.imageConfirmed.subscribe(f => emitted.push(f));
    await choose('gallery', chosen);
    expect(element.querySelector('[data-testid="image-capture-error"]')!.textContent).toContain(message);
    expect(element.querySelector('[data-testid="image-capture-preview"]')).toBeNull();
    expect(created).toEqual([]);
    expect(emitted).toEqual([]);
  });

  it('rejects a photo above the limit before reading it, telling the size and what to do', async () => {
    await choose('camera', file(JPEG, 'grande.jpg', 'image/jpeg', 10 * 1024 * 1024));
    const error = element.querySelector('[data-testid="image-capture-error"]')!.textContent!;
    expect(error).toContain('A imagem tem 10,0 MB e o limite é 10,0 MB.');
    expect(error).toContain('Reduza a resolução da câmera');
  });

  it('accepts exactly 10 MB, the same limit as the backend', async () => {
    await choose('camera', file(JPEG, 'limite.jpg', 'image/jpeg', 10 * 1024 * 1024 - JPEG.length));
    expect(element.querySelector('[data-testid="image-capture-error"]')).toBeNull();
    expect(element.querySelector('[data-testid="image-capture-preview"]')).not.toBeNull();
  });

  it('drops an image the browser cannot show and explains it', async () => {
    await choose('gallery', file(JPEG, 'corrompida.jpg', 'image/jpeg'));
    element.querySelector('img')!.dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(element.querySelector('[data-testid="image-capture-preview"]')).toBeNull();
    expect(element.textContent).toContain('Não foi possível exibir esta imagem.');
    expect(revoked).toEqual(['blob:preview-1']);
  });

  it('discards on request and blocks every action while disabled', async () => {
    await choose('gallery', file(PNG, 'b.png', 'image/png'));
    loadPreview();
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const emitted: File[] = [];
    component.imageConfirmed.subscribe(f => emitted.push(f));
    for (const id of ['camera', 'gallery', 'confirm', 'discard']) {
      expect(element.querySelector<HTMLButtonElement>(`[data-testid="image-capture-${id}"]`)!.disabled).toBe(true);
    }
    component.confirm();
    expect(emitted).toEqual([]);
    fixture.componentRef.setInput('disabled', false);
    fixture.detectChanges();
    element.querySelector<HTMLButtonElement>('[data-testid="image-capture-discard"]')!.click();
    fixture.detectChanges();
    expect(element.querySelector('[data-testid="image-capture-preview"]')).toBeNull();
  });

  it('uses the label given by the flow that reuses it', async () => {
    fixture.componentRef.setInput('confirmLabel', 'Analisar imagem');
    await choose('gallery', file(PNG, 'b.png', 'image/png'));
    expect(element.querySelector('[data-testid="image-capture-confirm"]')!.textContent).toContain('Analisar imagem');
  });

  it('releases the preview when it leaves the page', async () => {
    await choose('gallery', file(PNG, 'b.png', 'image/png'));
    fixture.destroy();
    expect(revoked).toEqual(['blob:preview-1']);
  });
});

describe('image helpers', () => {
  it('detects only real JPEG and PNG content', async () => {
    expect(await detectImageType(new Blob([new Uint8Array(JPEG)]))).toBe('image/jpeg');
    expect(await detectImageType(new Blob([new Uint8Array(PNG)]))).toBe('image/png');
    expect(await detectImageType(new Blob([new Uint8Array([0xff, 0xd8])]))).toBeNull();
    expect(await detectImageType(new Blob([new Uint8Array(PNG.slice(0, 7))]))).toBeNull();
    expect(await detectImageType(new Blob([new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0])]))).toBeNull();
  });

  it('formats sizes in Portuguese', () => {
    expect(formatSize(10)).toBe('1 KB');
    expect(formatSize(300 * 1024)).toBe('300 KB');
    expect(formatSize(3.46 * 1024 * 1024)).toBe('3,5 MB');
  });
});
