import { Component, DestroyRef, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

export const IMAGE_MAX_BYTES = 10 * 1024 * 1024;

/** Reads the first bytes, as the backend does: the declared type or name alone does not make a file an image. */
export async function detectImageType(file: Blob): Promise<'image/jpeg' | 'image/png' | null> {
  const head = new Uint8Array(await readHead(file));
  if (head.length >= 3 && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return 'image/jpeg';
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (head.length >= 8 && png.every((byte, i) => head[i] === byte)) return 'image/png';
  return null;
}

function readHead(file: Blob): Promise<ArrayBuffer> {
  const slice = file.slice(0, 8);
  if (typeof slice.arrayBuffer === 'function') return slice.arrayBuffer();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(slice);
  });
}

export function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

/**
 * H09.2: takes a photo with the camera or picks an image from the gallery, shows it and only hands the file to the
 * parent after the member confirms. It never calls the API and never starts an analysis: the parent decides what the
 * image is for (an attachment today, the E10 analysis later).
 *
 * The camera is the browser's own (`capture` on a file input), so no camera permission is asked when the page opens;
 * the system asks only after "Tirar foto" is pressed. A refused or missing camera leaves the gallery button working.
 */
@Component({
  selector: 'app-image-capture',
  imports: [MatButtonModule],
  template: `
    <div class="image-capture" data-testid="image-capture">
      <div class="capture-actions">
        <button matButton="outlined" type="button" (click)="openCamera()" [disabled]="disabled() || checking()"
          data-testid="image-capture-camera">Tirar foto</button>
        <button matButton="outlined" type="button" (click)="openGallery()" [disabled]="disabled() || checking()"
          data-testid="image-capture-gallery">Escolher da galeria</button>
      </div>
      <input #cameraInput type="file" accept="image/*" capture="environment" hidden tabindex="-1" aria-hidden="true"
        (change)="picked($event)" data-testid="image-capture-camera-input">
      <input #galleryInput type="file" accept="image/jpeg,image/png,.jpg,.jpeg,.png" hidden tabindex="-1" aria-hidden="true"
        (change)="picked($event)" data-testid="image-capture-gallery-input">
      <p class="capture-hint">JPG ou PNG, até 10 MB. Se a câmera não abrir ou o acesso for negado, use “Escolher da galeria”.</p>
      @if (checking()) { <p role="status">Conferindo a imagem…</p> }
      @if (error()) { <p class="capture-error" role="alert" data-testid="image-capture-error">{{ error() }}</p> }
      @if (selected(); as image) {
        <figure class="capture-preview" data-testid="image-capture-preview">
          <img [src]="image.url" [alt]="'Prévia de ' + image.file.name" (error)="previewFailed()" (load)="previewLoaded()">
          <figcaption>{{ image.file.name }} · {{ image.size }}</figcaption>
        </figure>
        <div class="capture-actions">
          <button matButton="filled" type="button" (click)="confirm()" [disabled]="disabled() || !previewReady()"
            data-testid="image-capture-confirm">{{ confirmLabel() }}</button>
          <button matButton type="button" (click)="discard()" [disabled]="disabled()"
            data-testid="image-capture-discard">Descartar</button>
        </div>
      }
    </div>`,
  styles: `
    :host { display: block; }
    .image-capture { display: grid; gap: .5rem; min-width: 0; }
    .capture-actions { display: flex; flex-wrap: wrap; gap: .5rem .75rem; }
    .capture-hint { margin: 0; color: #354a5f; font-size: .9em; }
    .capture-error { margin: 0; padding: .5rem .75rem; border-left: .25rem solid #ba1a1a; background: #ffdad6; color: #410002; }
    .capture-preview { margin: 0; display: grid; gap: .25rem; justify-items: start; min-width: 0; }
    .capture-preview img { display: block; max-width: 100%; max-height: 60vh; height: auto; border: 1px solid #c3c7cf; border-radius: .25rem; object-fit: contain; }
    .capture-preview figcaption { overflow-wrap: anywhere; color: #354a5f; }
  `,
})
export class ImageCaptureComponent {
  readonly disabled = input(false);
  readonly confirmLabel = input('Usar esta imagem');
  readonly maxBytes = input(IMAGE_MAX_BYTES);
  /** Emitted only after the preview and an explicit confirmation. */
  readonly imageConfirmed = output<File>();

  readonly selected = signal<{ file: File; url: string; size: string } | null>(null);
  readonly previewReady = signal(false);
  readonly checking = signal(false);
  readonly error = signal<string | null>(null);

  private readonly cameraInput = viewChild.required<ElementRef<HTMLInputElement>>('cameraInput');
  private readonly galleryInput = viewChild.required<ElementRef<HTMLInputElement>>('galleryInput');
  private pickSequence = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.release());
  }

  openCamera(): void { this.cameraInput().nativeElement.click(); }
  openGallery(): void { this.galleryInput().nativeElement.click(); }

  async picked(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    // Cancelling the camera or the gallery returns no file: keep whatever was already chosen.
    if (!file) return;
    const sequence = ++this.pickSequence;
    this.error.set(null);
    const problem = await this.validate(file);
    if (sequence !== this.pickSequence) return;
    if (problem) { this.release(); this.error.set(problem); return; }
    this.release();
    this.previewReady.set(false);
    this.selected.set({ file, url: URL.createObjectURL(file), size: formatSize(file.size) });
  }

  previewLoaded(): void { this.previewReady.set(true); }

  previewFailed(): void {
    this.release();
    this.error.set('Não foi possível exibir esta imagem. Tire outra foto ou escolha outro arquivo.');
  }

  confirm(): void {
    const image = this.selected();
    if (!image || !this.previewReady() || this.disabled()) return;
    this.imageConfirmed.emit(image.file);
  }

  discard(): void { this.release(); this.error.set(null); }

  /** Clears the preview after the parent finished with the image (for example, after the upload succeeded). */
  reset(): void { this.discard(); }

  private async validate(file: File): Promise<string | null> {
    if (file.size === 0) return 'A imagem está vazia. Tire outra foto ou escolha outro arquivo.';
    if (file.size > this.maxBytes()) {
      return `A imagem tem ${formatSize(file.size)} e o limite é ${formatSize(this.maxBytes())}. `
        + 'Reduza a resolução da câmera ou escolha outra imagem.';
    }
    this.checking.set(true);
    try {
      const type = await detectImageType(file);
      return type ? null : 'Somente imagens JPG ou PNG são aceitas. Formatos como HEIC ou WebP precisam ser convertidos antes.';
    } catch {
      return 'Não foi possível ler a imagem. Tente novamente.';
    } finally {
      this.checking.set(false);
    }
  }

  private release(): void {
    const current = this.selected();
    if (current) URL.revokeObjectURL(current.url);
    this.selected.set(null);
    this.previewReady.set(false);
  }
}
