import { expect, test } from '@playwright/test';

test('completes the protected initial setup and closes public registration', async ({ page }) => {
  await page.route('**/api/v1/setup/status', route => route.fulfill({
    status: 200, contentType: 'application/json', body: '{"status":"AVAILABLE"}',
  }));
  await page.route('**/api/v1/setup', async route => {
    expect(route.request().headers()['x-setup-secret']).toBe('segredo-temporario');
    expect(route.request().postDataJSON()).not.toHaveProperty('setupSecret');
    await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({
      administratorId: 'admin-id', administratorName: 'Diego', email: 'diego@example.com',
      spaceId: 'space-id', spaceName: 'Minha casa', currency: 'BRL', locale: 'pt-BR', timeZone: 'America/Sao_Paulo',
    }) });
  });
  await page.goto('/configuracao-inicial');
  await page.getByLabel('Segredo temporário').fill('segredo-temporario');
  await page.getByLabel('Nome do administrador').fill('Diego');
  await page.getByLabel('Email').fill('diego@example.com');
  await page.getByLabel('Senha').fill('frase segura 2026');
  await page.getByLabel('Nome do espaço').fill('Minha casa');
  await page.getByRole('button', { name: 'Criar administrador e espaço' }).click();
  await expect(page.getByRole('heading', { name: 'Espaço configurado' })).toBeVisible();
  await expect(page.getByText(/O cadastro inicial está fechado/)).toBeVisible();
  await expect(page.locator('form')).toHaveCount(0);
});

test('confirms a variable charge without settling it and keeps the typed value on conflict', async ({ page }) => {
  const estimate = { id: 'bill', origin: 'RECURRENCE', chargeConfirmed: false, description: 'Energia', amount: '180.00',
    currency: 'BRL', status: 'PENDING', dueDate: '2026-10-10', paymentDate: null, paidAmount: null, paidByUserId: null,
    referenceDate: '2026-10-10', overdue: false, categoryName: null, categoryId: null, responsibleUserId: null,
    responsibleDisplayName: null, notes: null, createdByDisplayName: 'Diego', paidByDisplayName: null,
    createdAt: '2026-09-28T12:00:00Z', version: 2, paymentAudit: null, chargeConfirmation: null, history: [] };
  let current: Record<string, unknown> = estimate;
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  await page.route('**/api/v1/identity/me', route => route.fulfill(json({ userId: 'actor', timeZone: 'America/Sao_Paulo' })));
  await page.route('**/api/v1/identity/members', route => route.fulfill(json([{ userId: 'actor', displayName: 'Diego', currentUser: true }])));
  await page.route('**/api/v1/categories**', route => route.fulfill(json([])));
  await page.route('**/api/v1/auth/csrf', route => route.fulfill(json({ headerName: 'X-XSRF-TOKEN' })));
  await page.route('**/api/v1/expenses/filter-options', route => route.fulfill(json({ responsiblePeople: [], payerPeople: [] })));
  await page.route('**/api/v1/expenses?**', route => route.fulfill(json({ content: [current], page: 0, size: 20,
    totalElements: 1, totalPages: 1, sort: 'REFERENCE_DATE', direction: 'ASC' })));
  await page.route('**/api/v1/expenses/bill', route => route.fulfill(json(current)));
  const bodies: unknown[] = [];
  await page.route('**/api/v1/expenses/bill/charge-confirmation', async route => {
    bodies.push(route.request().postDataJSON());
    if (bodies.length === 1) {
      current = { ...estimate, version: 3, dueDate: '2026-10-12' };
      await route.fulfill(json({ code: 'EXPENSE_STATE_CONFLICT', message: 'A despesa mudou.' }, 409));
      return;
    }
    current = { ...estimate, version: 4, amount: '205.40', chargeConfirmed: true, chargeConfirmation: {
      estimatedAmount: '180.00', confirmedAt: '2026-09-28T13:00:00Z', confirmedByUserId: 'actor', confirmedByDisplayName: 'Diego' } };
    await route.fulfill(json(current));
  });

  await page.goto('/despesas');
  await expect(page.getByText(/Valor estimado atual: R\$\s*180,00/)).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar valor da cobrança' }).click();
  await expect(page.getByText(/confirmar não registra pagamento/)).toBeVisible();
  await page.getByLabel('Valor confirmado da cobrança').fill('205,40');
  await page.locator('.charge-confirmation-card').getByRole('button', { name: 'Confirmar valor da cobrança' }).click();
  await expect(page.getByText('A cobrança mudou antes da confirmação.')).toBeVisible();
  await expect(page.getByLabel('Valor confirmado da cobrança')).toHaveValue('205,40');
  await page.getByRole('button', { name: /Revisei: usar versão atual/ }).click();
  await page.locator('.charge-confirmation-card').getByRole('button', { name: 'Confirmar valor da cobrança' }).click();
  await expect(page.getByText(/continua pendente de quitação/)).toBeVisible();
  expect(bodies).toEqual([{ version: 2, confirmedAmount: '205.40' }, { version: 3, confirmedAmount: '205.40' }]);
  await expect(page.getByText(/Valor da cobrança confirmado por Diego/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Quitar despesa' })).toBeVisible();
});

test('changes a recurrence from a period after reviewing the impact and keeps the typed data on conflict', async ({ page }) => {
  const segment = { effectiveMonth: '2026-09-01', description: 'Energia', amount: '180.00', frequency: 'MONTHLY', dueDay: 5,
    categoryId: null, categoryName: null, responsibleUserId: null, responsibleDisplayName: null };
  const recurrence = { id: 'rec-1', description: 'Energia', amount: '180.00', valueType: 'VARIABLE_ESTIMATE', frequency: 'MONTHLY',
    firstDueDate: '2026-09-05', lastDueDate: null, baseDay: 5, categoryId: null, categoryName: null, responsibleUserId: null,
    responsibleDisplayName: null, createdByDisplayName: 'Diego', createdAt: '2026-09-01T12:00:00Z', version: 0,
    previewDates: ['2026-09-05'], upcomingDates: ['2026-09-05', '2026-10-05', '2026-11-05'], closedAt: null, closedByDisplayName: null,
    closureReason: null, segments: [segment], changes: [] };
  const impact = { recurrenceId: 'rec-1', operation: 'CHANGE', version: 0, effectiveDueDate: '2026-10-05', changedFields: ['amount'],
    impactToken: 'token-1', updatedCount: 1, removedCount: 0, reviewCount: 0, preservedCount: 1, forecasts: [],
    occurrences: [
      { expenseId: 'e-oct', scheduledDueDate: '2026-10-05', dueDate: '2026-10-05', description: 'Energia', amount: '195.00',
        status: 'PENDING', chargeConfirmed: true, action: 'PRESERVE', reason: 'UNCHANGED', changes: [], preservedFields: ['amount'] },
      { expenseId: 'e-nov', scheduledDueDate: '2026-11-05', dueDate: '2026-11-05', description: 'Energia', amount: '180.00',
        status: 'PENDING', chargeConfirmed: false, action: 'UPDATE', reason: 'CHANGED',
        changes: [{ field: 'amount', previousValue: '180.00', newValue: '250.00' }], preservedFields: [] }] };
  let current: Record<string, unknown> = recurrence;
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  await page.route('**/api/v1/identity/members', route => route.fulfill(json([{ userId: 'actor', displayName: 'Diego', currentUser: true }])));
  await page.route('**/api/v1/categories**', route => route.fulfill(json([])));
  await page.route('**/api/v1/auth/csrf', route => route.fulfill(json({ headerName: 'X-XSRF-TOKEN' })));
  await page.route('**/api/v1/recurrences', route => route.fulfill(json([current])));
  await page.route('**/api/v1/recurrences/forecasts', route => route.fulfill(json({ from: '2026-09', to: '2027-09', occurrences: [] })));
  const previews: unknown[] = []; const applies: Record<string, unknown>[] = [];
  await page.route('**/api/v1/recurrences/rec-1/changes/preview', async route => {
    previews.push(route.request().postDataJSON());
    await route.fulfill(json({ ...impact, impactToken: `token-${previews.length}` }));
  });
  await page.route('**/api/v1/recurrences/rec-1/changes', async route => {
    applies.push(route.request().postDataJSON());
    if (applies.length === 1) {
      await route.fulfill(json({ code: 'RECURRENCE_IMPACT_CHANGED', message: 'Os lançamentos mudaram desde a prévia. Nada foi aplicado.' }, 409));
      return;
    }
    current = { ...recurrence, version: 1, segments: [segment, { ...segment, effectiveMonth: '2026-10-01', amount: '250.00' }],
      changes: [{ id: 'c-1', type: 'CHANGE', actorUserId: 'actor', actorDisplayName: 'Diego', occurredAt: '2026-09-28T13:00:00Z',
        version: 1, effectiveDueDate: '2026-10-05', changedFields: ['amount'], reason: null, updatedCount: 1, removedCount: 0,
        reviewCount: 0, preservedCount: 1 }] };
    await route.fulfill(json({ recurrence: current, replayed: false, change: (current.changes as unknown[])[0] }));
  });
  const closures: Record<string, unknown>[] = [];
  await page.route('**/api/v1/recurrences/rec-1/closure/preview', route => route.fulfill(json({ ...impact, operation: 'CLOSURE',
    version: 1, changedFields: ['lastDueDate'], impactToken: 'closure-token', occurrences: [{ ...impact.occurrences[1], action: 'REMOVE',
      reason: 'AFTER_END', changes: [] }] })));
  await page.route('**/api/v1/recurrences/rec-1/closure', async route => {
    closures.push(route.request().postDataJSON());
    current = { ...current, version: 2, lastDueDate: '2026-10-05', closedAt: '2026-09-28T14:00:00Z', closedByDisplayName: 'Diego',
      closureReason: 'Mudança' };
    await route.fulfill(json({ recurrence: current, replayed: false, change: { id: 'c-2', type: 'CLOSURE', effectiveDueDate: '2026-10-05' } }));
  });

  await page.goto('/recorrencias');
  await page.getByRole('button', { name: 'Alterar a partir de um vencimento' }).click();
  await expect(page.getByText(/Valores confirmados e vencimentos corrigidos/)).toBeVisible();
  await page.getByLabel('A partir do vencimento').selectOption('2026-10-05');
  await page.getByRole('textbox', { name: 'Estimativa' }).fill('250,00');
  await page.getByRole('button', { name: 'Revisar impacto' }).click();
  await expect(page.getByText('Preservado: estimativa')).toBeVisible();
  await expect(page.getByText('estimativa: 180.00 → 250.00')).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar alteração' }).click();
  await expect(page.getByText(/Nada foi aplicado. Os dados digitados foram mantidos/)).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Estimativa' })).toHaveValue('250,00');
  await page.getByRole('button', { name: 'Revisar impacto' }).click();
  await page.getByRole('button', { name: 'Confirmar alteração' }).click();
  await expect(page.getByText(/alterada a partir de 2026-10-05/)).toBeVisible();
  expect(applies.map(body => [body['impactToken'], body['amount'], body['version']])).toEqual([['token-1', '250.00', 0], ['token-2', '250.00', 0]]);

  await page.getByRole('button', { name: 'Encerrar recorrência' }).click();
  await expect(page.getByText(/Não apaga o histórico/)).toBeVisible();
  await page.getByRole('combobox', { name: 'Último vencimento' }).selectOption('2026-10-05');
  await page.getByLabel('Motivo do encerramento').fill('Mudança');
  await page.getByRole('button', { name: 'Revisar impacto' }).click();
  await expect(page.getByText('Sai da programação (cancelado com motivo)')).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar encerramento' }).click();
  await expect(page.getByText(/Encerrada: último vencimento 2026-10-05/)).toBeVisible();
  expect(closures).toEqual([{ version: 1, lastDueDate: '2026-10-05', reason: 'Mudança', impactToken: 'closure-token' }]);
});

test('reviews an installment purchase with the cent remainder on the last installment before creating it', async ({ page }) => {
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const installments = [['33.33', '2027-01-31'], ['33.33', '2027-02-28'], ['33.34', '2027-03-31']]
    .map(([amount, dueDate], index) => ({ number: index + 1, count: 3, amount, dueDate, expenseId: null, status: null }));
  const preview = { description: 'Sofá', totalAmount: '100.00', installmentCount: 3, firstDueDate: '2027-01-31',
    lastDueDate: '2027-03-31', regularAmount: '33.33', lastAmount: '33.34', lastInstallmentAdjustment: '0.01',
    installmentsSum: '100.00', installments };
  await page.route('**/api/v1/identity/members', route => route.fulfill(json([{ userId: 'actor', displayName: 'Diego', currentUser: true }])));
  await page.route('**/api/v1/categories**', route => route.fulfill(json([{ id: 'cat-1', name: 'Casa', active: true }])));
  await page.route('**/api/v1/auth/csrf', route => route.fulfill(json({ headerName: 'X-XSRF-TOKEN' })));
  await page.route('**/api/v1/identity/me', route => route.fulfill(json({ userId: 'actor', timeZone: 'America/Sao_Paulo' })));
  await page.route('**/api/v1/installment-purchases?**', route => route.fulfill(json({ items: [], page: 0, size: 10, totalItems: 0 })));
  const previews: unknown[] = [];
  await page.route('**/api/v1/installment-purchases/preview', async route => {
    previews.push(route.request().postDataJSON());
    await route.fulfill(json(preview));
  });
  const creations: { body: unknown; key: string | undefined }[] = [];
  await page.route('**/api/v1/installment-purchases', async route => {
    creations.push({ body: route.request().postDataJSON(), key: route.request().headers()['idempotency-key'] });
    if (creations.length === 1) { await route.abort('failed'); return; }
    await route.fulfill(json({ ...preview, id: 'purchase-1', categoryId: 'cat-1', categoryName: 'Casa',
      responsibleUserId: null, responsibleDisplayName: null, createdByUserId: 'actor', createdByDisplayName: 'Diego',
      createdAt: '2026-09-28T12:00:00Z', installments: installments.map(i => ({ ...i, expenseId: `e-${i.number}`, status: 'PENDING' })) }, 201));
  });

  await page.goto('/compras-parceladas');
  await page.getByLabel('Descrição').fill('Sofá');
  await page.getByLabel('Valor total').fill('100,00');
  await page.getByLabel('Quantidade de parcelas').fill('3');
  await page.getByLabel('Vencimento da primeira parcela').fill('2027-01-31');
  await page.getByLabel('Categoria (opcional)').selectOption('cat-1');
  await page.getByRole('button', { name: 'Revisar parcelas' }).click();
  await expect(page.getByText('Revise antes de confirmar')).toBeVisible();
  await expect(page.getByRole('row', { name: /3\/3 2027-03-31 R\$ 33\.34/ })).toBeVisible();
  await expect(page.getByText(/A última parcela tem R\$ 0\.01 a mais/)).toBeVisible();
  expect(previews).toEqual([{ description: 'Sofá', totalAmount: '100.00', installmentCount: 3, firstDueDate: '2027-01-31',
    categoryId: 'cat-1', responsibleUserId: null }]);

  const confirm = page.getByRole('button', { name: 'Confirmar e criar 3 parcelas' });
  await confirm.click();
  await expect(page.getByText(/a repetição não duplica parcelas/)).toBeVisible();
  await confirm.click();
  await expect(page.getByText(/criada com 3 parcelas pendentes, de 2027-01-31 a 2027-03-31/)).toBeVisible();
  expect(creations).toHaveLength(2);
  expect(creations[1].key).toBe(creations[0].key);
  expect(creations[1].body).toEqual(previews[0]);
});

test('shows purchase progress and pays only the selected pending installments in one batch', async ({ page }) => {
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const item = (number: number, status: string, extra: Record<string, unknown> = {}) => ({ number, count: 3,
    amount: number === 3 ? '33.34' : '33.33', dueDate: `2026-${String(8 + number).padStart(2, '0')}-15`,
    expenseId: `e-${number}`, status, version: number, overdue: false, description: 'Sofá', categoryName: null,
    responsibleDisplayName: null, paymentDate: null, paidAmount: null, ...extra });
  const progress = (paid: number) => ({ installmentCount: 3, paidCount: paid, pendingCount: 3 - paid,
    overdueCount: paid === 0 ? 1 : 0, cancelledCount: 0, paidAmount: paid ? '66.66' : '0.00',
    pendingAmount: paid ? '33.34' : '100.00', overdueAmount: paid ? '0.00' : '33.33', cancelledAmount: '0.00',
    nextDueDate: paid ? '2026-11-15' : '2026-09-15' });
  let paid = 0;
  const summary = () => ({ id: 'p-1', description: 'Sofá', totalAmount: '100.00', installmentCount: 3,
    firstDueDate: '2026-09-15', lastDueDate: '2026-11-15', categoryName: null, responsibleDisplayName: null,
    createdAt: '2026-08-01T12:00:00Z', progress: progress(paid) });
  const detail = () => ({ ...summary(), categoryId: null, responsibleUserId: null, createdByUserId: 'actor',
    createdByDisplayName: 'Diego', installmentsSum: '100.00', installments: paid
      ? [item(1, 'PAID', { paymentDate: '2026-09-28', paidAmount: '33.33' }), item(2, 'PAID', { paymentDate: '2026-09-28', paidAmount: '33.33' }), item(3, 'PENDING')]
      : [item(1, 'PENDING', { overdue: true }), item(2, 'PENDING'), item(3, 'PENDING')] });
  await page.route('**/api/v1/identity/me', route => route.fulfill(json({ userId: 'actor', timeZone: 'America/Sao_Paulo' })));
  await page.route('**/api/v1/identity/members', route => route.fulfill(json([{ userId: 'actor', displayName: 'Diego', currentUser: true }])));
  await page.route('**/api/v1/categories**', route => route.fulfill(json([])));
  await page.route('**/api/v1/auth/csrf', route => route.fulfill(json({ headerName: 'X-XSRF-TOKEN' })));
  await page.route('**/api/v1/installment-purchases?**', route => route.fulfill(json({ items: [summary()], page: 0, size: 10, totalItems: 1 })));
  await page.route('**/api/v1/installment-purchases/p-1', route => route.fulfill(json(detail())));
  const batches: { body: { items: unknown[] }; key: string | undefined }[] = [];
  await page.route('**/api/v1/expenses/batch-payment', async route => {
    batches.push({ body: route.request().postDataJSON(), key: route.request().headers()['idempotency-key'] });
    paid = 2;
    await route.fulfill(json({ operationId: 'op-1', replayed: false, items: batches[0].body.items }));
  });

  await page.goto('/compras-parceladas');
  await expect(page.getByText('0 de 3 pagas · 3 pendentes (1 atrasadas)')).toBeVisible();
  await expect(page.getByText(/não é saldo bancário/)).toBeVisible();
  await page.getByRole('button', { name: 'Ver parcelas de Sofá' }).click();
  await expect(page.getByRole('row', { name: /1\/3 2026-09-15 R\$ 33\.33 Atrasada/ })).toBeVisible();
  await page.getByLabel('Selecionar parcela 1/3').check();
  await page.getByLabel('Selecionar parcela 2/3').check();
  await page.getByRole('button', { name: 'Quitar selecionadas (2)' }).click();
  await expect(page.getByText('Confirmo a quitação integral das 2 parcelas, no total de R$ 66.66.')).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar quitação' }).click();
  await expect(page.getByText('Confirme a quitação para continuar.')).toBeVisible();
  expect(batches).toHaveLength(0);
  await page.getByLabel(/Confirmo a quitação integral/).check();
  await page.getByRole('button', { name: 'Confirmar quitação' }).click();
  await expect(page.getByText('2 parcelas quitadas de uma vez.')).toBeVisible();
  await expect(page.getByText('2 de 3 pagas · 1 pendentes')).toBeVisible();
  await expect(page.getByRole('row', { name: /2\/3 2026-10-15 R\$ 33\.33 Paga em 2026-09-28/ })).toBeVisible();
  expect(batches).toHaveLength(1);
  expect(batches[0].key).toBeTruthy();
  expect(batches[0].body).toMatchObject({ items: [{ expenseId: 'e-1', version: 1 }, { expenseId: 'e-2', version: 2 }],
    paidByUserId: 'actor', confirmed: true });
});

test('reviews the impact before changing following installments and cancels one with a replacement purchase', async ({ page }) => {
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const item = (number: number, status: string, dueDate: string, extra: Record<string, unknown> = {}) => ({ number,
    count: 3, amount: number === 3 ? '33.34' : '33.33', dueDate, expenseId: `e-${number}`, status, version: number,
    overdue: false, description: 'Sofá', categoryId: null, categoryName: null, responsibleUserId: null,
    responsibleDisplayName: null, paymentDate: status === 'PAID' ? '2026-09-28' : null,
    paidAmount: status === 'PAID' ? '33.33' : null, ...extra });
  let installments = [item(1, 'PAID', '2026-09-15'), item(2, 'PENDING', '2026-10-15'), item(3, 'PENDING', '2026-11-15')];
  const detail = () => ({ id: 'p-1', description: 'Sofá', totalAmount: '100.00', installmentCount: 3,
    firstDueDate: '2026-09-15', lastDueDate: '2026-11-15', categoryId: null, categoryName: null, responsibleUserId: null,
    responsibleDisplayName: null, createdByUserId: 'actor', createdByDisplayName: 'Diego', createdAt: '2026-08-01T12:00:00Z',
    installmentsSum: '100.00', replacesPurchaseId: null, installments,
    progress: { installmentCount: 3, paidCount: 1, pendingCount: 2, overdueCount: 0, cancelledCount: 0, paidAmount: '33.33',
      pendingAmount: '66.67', overdueAmount: '0.00', cancelledAmount: '0.00', nextDueDate: '2026-10-15' } });
  await page.route('**/api/v1/identity/me', route => route.fulfill(json({ userId: 'actor', timeZone: 'America/Sao_Paulo' })));
  await page.route('**/api/v1/identity/members', route => route.fulfill(json([{ userId: 'actor', displayName: 'Diego', currentUser: true }])));
  await page.route('**/api/v1/categories**', route => route.fulfill(json([])));
  await page.route('**/api/v1/auth/csrf', route => route.fulfill(json({ headerName: 'X-XSRF-TOKEN' })));
  await page.route('**/api/v1/installment-purchases?**', route => route.fulfill(json({ items: [detail()], page: 0, size: 10, totalItems: 1 })));
  await page.route('**/api/v1/installment-purchases/p-1', route => route.fulfill(json(detail())));
  const calls: { url: string; body: Record<string, unknown>; key: string | undefined }[] = [];
  const record = (route: import('@playwright/test').Route) => calls.push({ url: new URL(route.request().url()).pathname,
    body: route.request().postDataJSON(), key: route.request().headers()['idempotency-key'] });
  await page.route('**/api/v1/installment-purchases/p-1/changes/preview', route => { record(route); return route.fulfill(json({
    changeType: 'CHANGE', impactToken: 'tok-change', affectedAmount: '66.67', replacement: null,
    affected: [{ number: 2, expenseId: 'e-2', version: 2, amount: '33.33', dueDate: '2026-10-15',
      changes: [{ field: 'dueDate', from: '2026-10-15', to: '2026-10-20' }] },
    { number: 3, expenseId: 'e-3', version: 3, amount: '33.34', dueDate: '2026-11-15',
      changes: [{ field: 'dueDate', from: '2026-11-15', to: '2026-11-20' }] }],
    preserved: [{ number: 1, status: 'PAID', reason: 'PAID' }] })); });
  await page.route('**/api/v1/installment-purchases/p-1/changes', route => {
    record(route);
    installments = [installments[0], item(2, 'PENDING', '2026-10-20', { version: 3 }), item(3, 'PENDING', '2026-11-20', { version: 4 })];
    return route.fulfill(json({ changeId: 'c-1', changeType: 'CHANGE', affectedCount: 2, preservedCount: 1,
      purchase: detail(), replacement: null, replayed: false }));
  });
  const replacement = { description: 'Sofá (restante)', totalAmount: '40.00', installmentCount: 2, firstDueDate: '2026-11-20',
    lastDueDate: '2026-12-20', installmentsSum: '40.00', lastInstallmentAdjustment: '0.00', installments: [] };
  await page.route('**/api/v1/installment-purchases/p-1/cancellation/preview', route => { record(route); return route.fulfill(json({
    changeType: 'CANCELLATION', impactToken: 'tok-cancel', affectedAmount: '33.34', replacement,
    affected: [{ number: 3, expenseId: 'e-3', version: 4, amount: '33.34', dueDate: '2026-11-20',
      changes: [{ field: 'status', from: 'PENDING', to: 'CANCELLED' }] }],
    preserved: [{ number: 1, status: 'PAID', reason: 'PAID' }, { number: 2, status: 'PENDING', reason: 'NOT_SELECTED' }] })); });
  await page.route('**/api/v1/installment-purchases/p-1/cancellation', route => {
    record(route);
    installments = [installments[0], installments[1], item(3, 'CANCELLED', '2026-11-20', { version: 5 })];
    return route.fulfill(json({ changeId: 'c-2', changeType: 'CANCELLATION', affectedCount: 1, preservedCount: 2,
      purchase: detail(), replacement: { ...detail(), id: 'p-2', description: 'Sofá (restante)', installmentCount: 2 },
      replayed: false }));
  });

  await page.goto('/compras-parceladas');
  await page.getByRole('button', { name: 'Ver parcelas de Sofá' }).click();
  await page.getByRole('button', { name: 'Alterar parcelas pendentes' }).click();
  await page.getByLabel('A partir da parcela').selectOption({ label: '2/3 · 2026-10-15' });
  await page.getByLabel('Esta e as próximas pendentes').check();
  await page.getByLabel('Alterar vencimento').check();
  await page.getByLabel('Novo vencimento').fill('2026-10-20');
  await page.getByRole('button', { name: 'Revisar impacto' }).click();
  await expect(page.getByText('2 parcelas serão alteradas.')).toBeVisible();
  await expect(page.getByText('Vencimento: 2026-11-15 → 2026-11-20')).toBeVisible();
  await expect(page.getByText('1 (paga, não muda)')).toBeVisible();
  expect(calls.filter(c => c.url.endsWith('/changes'))).toHaveLength(0);
  await page.getByRole('button', { name: 'Confirmar alteração' }).click();
  await expect(page.getByText('Alteração aplicada a 2 parcelas; 1 preservada.')).toBeVisible();
  await expect(page.getByRole('row', { name: /3\/3 2026-11-20 R\$ 33\.34/ })).toBeVisible();
  const change = calls.find(c => c.url.endsWith('/changes'))!;
  expect(change.key).toBeTruthy();
  expect(change.body).toMatchObject({ fromNumber: 2, scope: 'THIS_AND_FOLLOWING', changedFields: ['dueDate'],
    dueDate: '2026-10-20', impactToken: 'tok-change' });

  await page.getByLabel('Selecionar parcela 3/3').check();
  await page.getByRole('button', { name: 'Cancelar selecionadas (1)' }).click();
  await page.getByLabel('Motivo do cancelamento').fill('Loja reduziu o saldo');
  await page.getByLabel(/Criar nova compra com o restante/).check();
  await page.getByLabel('Valor total da nova compra').fill('40.00');
  await page.getByRole('button', { name: 'Revisar cancelamento' }).click();
  await expect(page.getByText('1 parcela será cancelada, somando R$ 33.34.')).toBeVisible();
  await expect(page.getByText(/Nova compra “Sofá \(restante\)”: R\$ 40\.00 em 2 parcelas/)).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar cancelamento' }).click();
  await expect(page.getByText('1 parcela cancelada; 2 preservadas. Nova compra “Sofá (restante)” criada com 2 parcelas.')).toBeVisible();
  const cancel = calls.find(c => c.url.endsWith('/cancellation'))!;
  expect(cancel.key).toBeTruthy();
  expect(cancel.key).not.toBe(change.key);
  expect(cancel.body).toMatchObject({ installmentNumbers: [3], reason: 'Loja reduziu o saldo', impactToken: 'tok-cancel',
    replacement: { description: 'Sofá (restante)', totalAmount: '40.00', installmentCount: 2, firstDueDate: '2026-11-20' } });
});

test('H06.1 shows the due-date dashboard with filters applied to totals and list', async ({ page }) => {
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const indicators = (planned: string) => ({ plannedCount: 3, plannedTotal: planned, plannedEstimated: '180.00', paidCount: 1,
    paidTotal: '155.00', pendingCount: 2, pendingTotal: '1680.00', pendingEstimated: '180.00', overdueCount: 1,
    overdueTotal: '1500.00', overdueEstimated: '0.00', adjustmentIncrease: '5.00', adjustmentDiscount: '0.00', adjustmentNet: '5.00' });
  const reportCalls: URL[] = [];
  const listCalls: URL[] = [];
  await page.route('**/api/v1/identity/me', route => route.fulfill(json({ userId: 'actor', timeZone: 'America/Sao_Paulo' })));
  await page.route('**/api/v1/categories**', route => route.fulfill(json([{ id: 'cat', name: 'Moradia', archived: false, version: 0, updatedAt: '' }])));
  await page.route('**/api/v1/expenses/filter-options', route => route.fulfill(json({ responsiblePeople: [], payerPeople: [] })));
  await page.route('**/api/v1/reports/due-dashboard?**', route => {
    const url = new URL(route.request().url());
    reportCalls.push(url);
    const month = url.searchParams.get('month')!;
    route.fulfill(json({ month, periodStart: `${month}-01`, periodEnd: `${month}-30`, dateBasis: 'DUE_DATE', today: '2026-09-29',
      timeZone: 'America/Sao_Paulo', indicators: indicators(url.searchParams.get('categoryId') ? '1500.00' : '1835.00'),
      previousPending: { dueBefore: `${month}-01`, count: 1, total: '800.00', estimated: '0.00', overdueCount: 1, overdueTotal: '800.00' } }));
  });
  await page.route('**/api/v1/expenses?**', route => {
    listCalls.push(new URL(route.request().url()));
    route.fulfill(json({ content: [{ id: 'rent', origin: 'ONE_OFF', installment: null, chargeConfirmed: true, description: 'Aluguel',
      amount: '1500.00', currency: 'BRL', status: 'PENDING', dueDate: '2026-09-10', paymentDate: null, paidAmount: null,
      paidByUserId: null, referenceDate: '2026-09-10', overdue: true, categoryName: 'Moradia', categoryId: 'cat',
      responsibleUserId: null, responsibleDisplayName: null, notes: null, createdByDisplayName: 'Diego', paidByDisplayName: null,
      createdAt: '2026-09-01T12:00:00Z', version: 0, history: [] }], page: 0, size: 20, totalElements: 1, totalPages: 1,
      sort: 'REFERENCE_DATE', direction: 'ASC' }));
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/painel');
  await expect(page.getByRole('heading', { name: 'Painel por vencimento' })).toBeVisible();
  await expect(page.getByTestId('planned-total')).toHaveText(/R\$\s*1\.835,00/);
  await expect(page.getByTestId('pending-total')).toHaveText(/R\$\s*1\.680,00/);
  await expect(page.getByTestId('adjustment-net')).toHaveText(/\+R\$\s*5,00/);
  await expect(page.getByText('Base temporal: vencimento')).toBeVisible();
  await expect(page.getByTestId('previous-total')).toContainText('800,00');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const firstMonth = reportCalls[0].searchParams.get('month')!;
  expect(listCalls[0].searchParams.get('dateBasis')).toBe('DUE_DATE');
  expect(listCalls[0].searchParams.get('dateFrom')).toBe(`${firstMonth}-01`);

  await page.getByLabel('Categoria').selectOption('cat');
  await page.getByRole('button', { name: 'Aplicar filtros' }).click();
  await expect(page.getByTestId('planned-total')).toHaveText(/R\$\s*1\.500,00/);
  expect(reportCalls.at(-1)!.searchParams.get('categoryId')).toBe('cat');
  expect(listCalls.at(-1)!.searchParams.get('categoryId')).toBe('cat');

  await page.getByRole('button', { name: 'Próximo mês' }).click();
  await expect.poll(() => reportCalls.at(-1)!.searchParams.get('month')).not.toBe(firstMonth);
  expect(listCalls.at(-1)!.searchParams.get('categoryId')).toBe('cat');
});

test('H06.2 shows active payments by payment date with payer, recorder and correction author', async ({ page }) => {
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const calls: URL[] = [];
  await page.route('**/api/v1/identity/me', route => route.fulfill(json({ userId: 'actor', timeZone: 'America/Sao_Paulo' })));
  await page.route('**/api/v1/categories**', route => route.fulfill(json([])));
  await page.route('**/api/v1/expenses/filter-options', route => route.fulfill(json({ responsiblePeople: [],
    payerPeople: [{ userId: 'bia', displayName: 'Bia', activeMember: true }] })));
  await page.route('**/api/v1/reports/payments?**', route => {
    const url = new URL(route.request().url());
    calls.push(url);
    const month = url.searchParams.get('month')!;
    const filtered = url.searchParams.get('payerUserId') === 'bia';
    route.fulfill(json({ month, periodStart: `${month}-01`, periodEnd: `${month}-31`, dateBasis: 'PAYMENT_DATE',
      timeZone: 'America/Sao_Paulo',
      indicators: { count: filtered ? 1 : 2, paidTotal: filtered ? '99.00' : '254.00', chargeTotal: filtered ? '99.00' : '249.00',
        adjustmentIncrease: filtered ? '0.00' : '5.00', adjustmentDiscount: '0.00', adjustmentNet: filtered ? '0.00' : '5.00' },
      content: [{ expenseId: 'gym', description: 'Academia', origin: 'ONE_OFF', installment: null, dueDate: '2026-10-01',
        chargeAmount: '99.00', chargeConfirmed: true, paidAmount: '99.00', adjustment: '0.00', paymentDate: '2026-10-01',
        payerUserId: 'bia', payerDisplayName: 'Bia', recordedByUserId: 'ana', recordedByDisplayName: 'Ana',
        recordedAt: '2026-09-30T15:00:00Z', batchPayment: false, categoryName: null, responsibleDisplayName: null,
        correctionCount: 1, lastCorrection: { actorUserId: 'ana', actorDisplayName: 'Ana', correctedAt: '2026-10-01T15:00:00Z',
          changedFields: ['paymentDate', 'paidByUserId'] } }],
      page: 0, size: 20, totalElements: filtered ? 1 : 2, totalPages: 1, sort: url.searchParams.get('sort'),
      direction: url.searchParams.get('direction') }));
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/pagamentos');
  await expect(page.getByRole('heading', { name: 'Pagamentos do mês' })).toBeVisible();
  await expect(page.getByText('Base temporal: data do pagamento')).toBeVisible();
  await expect(page.getByTestId('payments-paid-total')).toHaveText(/R\$\s*254,00/);
  await expect(page.getByTestId('payments-adjustment-net')).toHaveText(/\+R\$\s*5,00/);
  await expect(page.getByText('Pago por Bia')).toBeVisible();
  await expect(page.getByTestId('payment-correction')).toContainText('Corrigida por Ana');
  await expect(page.getByTestId('payment-correction')).toContainText('data do pagamento, pagador');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  expect(calls[0].searchParams.get('sort')).toBe('PAYMENT_DATE');
  expect(calls[0].searchParams.has('status')).toBe(false);

  await page.getByLabel('Pagador').selectOption({ label: 'Bia' });
  await page.getByLabel('Ordenar por').selectOption('PAID_AMOUNT');
  await page.getByRole('button', { name: 'Aplicar filtros' }).click();
  await expect(page.getByTestId('payments-paid-total')).toHaveText(/R\$\s*99,00/);
  const last = calls[calls.length - 1];
  expect(last.searchParams.get('payerUserId')).toBe('bia');
  expect(last.searchParams.get('sort')).toBe('PAID_AMOUNT');
  expect(last.searchParams.get('page')).toBe('0');
});

test('H06.3 shows the integrated planning with forecasts marked, month drill-down and filters on the whole set', async ({ page }) => {
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const calls: URL[] = [];
  const totals = (planned: string, forecast: string, estimated: string) => ({ count: 3, plannedTotal: planned,
    confirmedTotal: '1200.00', estimatedTotal: estimated, materializedCount: 2, materializedTotal: '1300.00', forecastCount: 1,
    forecastTotal: forecast, paidCount: 0, paidTotal: '0.00', openCount: 3, openTotal: planned, oneOffTotal: '1200.00',
    installmentTotal: '0.00', recurrenceTotal: '280.00' });
  const months = ['2026-09', '2026-10', '2026-11', '2026-12', '2027-01', '2027-02', '2027-03', '2027-04', '2027-05',
    '2027-06', '2027-07', '2027-08', '2027-09'];
  await page.route('**/api/v1/identity/me', route => route.fulfill(json({ userId: 'actor', timeZone: 'America/Sao_Paulo' })));
  await page.route('**/api/v1/categories**', route => route.fulfill(json([{ id: 'casa', name: 'Casa', archived: false }])));
  await page.route('**/api/v1/expenses/filter-options', route => route.fulfill(json({ responsiblePeople: [], payerPeople: [] })));
  await page.route('**/api/v1/reports/planning**', route => {
    const url = new URL(route.request().url());
    calls.push(url);
    const month = url.searchParams.get('month') ?? '2026-09';
    const filtered = url.searchParams.get('categoryId') === 'casa';
    const monthTotals = month === '2026-09' ? totals(filtered ? '1300.00' : '1480.00', filtered ? '100.00' : '180.00', '180.00')
      : totals('0.00', '0.00', '0.00');
    route.fulfill(json({ horizonStart: '2026-09', horizonEnd: '2027-09', periodStart: '2026-09-01', periodEnd: '2027-09-30',
      dateBasis: 'DUE_DATE', today: '2026-09-29', timeZone: 'America/Sao_Paulo',
      totals: totals(filtered ? '1300.00' : '1480.00', filtered ? '100.00' : '180.00', '180.00'),
      months: months.map(value => ({ month: value, totals: value === '2026-09' ? monthTotals : totals('0.00', '0.00', '0.00') })),
      month, monthTotals,
      content: month !== '2026-09' ? [] : [
        { kind: 'EXPENSE', expenseId: 'car', recurrenceId: null, origin: 'ONE_OFF', installment: null,
          description: 'Seguro do carro com descrição longa para testar a quebra em telas estreitas', date: '2026-09-10',
          dueDate: '2026-09-10', amount: '1200.00', estimated: false, status: 'PENDING', overdue: true, paidAmount: null,
          paymentDate: null, categoryName: 'Casa', responsibleDisplayName: null },
        { kind: 'FORECAST', expenseId: null, recurrenceId: 'luz', origin: 'RECURRENCE', installment: null,
          description: 'Luz', date: '2026-09-20', dueDate: '2026-09-20', amount: '180.00', estimated: true, status: 'FORECAST',
          overdue: false, paidAmount: null, paymentDate: null, categoryName: null, responsibleDisplayName: null },
      ],
      page: 0, size: 20, totalElements: month === '2026-09' ? 2 : 0, totalPages: month === '2026-09' ? 1 : 0 }));
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/planejamento');
  await expect(page.getByRole('heading', { name: 'Planejamento dos próximos meses' })).toBeVisible();
  await expect(page.getByText('Base temporal: vencimento')).toBeVisible();
  await expect(page.getByText(/Não mostra receitas, saldo nem orçamento/)).toBeVisible();
  await expect(page.getByTestId('planning-total')).toHaveText(/R\$\s*1\.480,00/);
  await expect(page.getByTestId('planning-forecast')).toContainText('(1)');
  await expect(page.getByTestId('planning-item')).toHaveCount(2);
  await expect(page.getByTestId('planning-item').nth(1)).toContainText('Previsão');
  await expect(page.getByTestId('planning-item').nth(1)).toContainText('a confirmar');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  expect(calls[0].searchParams.has('month')).toBe(false);

  await page.getByLabel('Categoria').selectOption({ label: 'Casa' });
  await page.getByRole('button', { name: 'Aplicar filtros' }).click();
  await expect(page.getByTestId('planning-total')).toHaveText(/R\$\s*1\.300,00/);
  expect(calls[calls.length - 1].searchParams.get('categoryId')).toBe('casa');

  await page.getByRole('button', { name: 'Ver novembro de 2026' }).click();
  await expect(page.getByText('Nenhuma despesa nem previsão neste mês com os filtros escolhidos.')).toBeVisible();
  const last = calls[calls.length - 1];
  expect(last.searchParams.get('month')).toBe('2026-11');
  expect(last.searchParams.get('categoryId')).toBe('casa');
  expect(last.searchParams.get('page')).toBe('0');
});

test('H06.4 downloads the CSV of the selection on screen and explains a refused export', async ({ page }) => {
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const exportCalls: URL[] = [];
  await page.route('**/api/v1/identity/me', route => route.fulfill(json({ userId: 'actor', timeZone: 'America/Sao_Paulo' })));
  await page.route('**/api/v1/identity/members', route => route.fulfill(json([{ userId: 'actor', displayName: 'Diego', currentUser: true }])));
  await page.route('**/api/v1/categories**', route => route.fulfill(json([])));
  await page.route('**/api/v1/expenses/filter-options', route => route.fulfill(json({ responsiblePeople: [], payerPeople: [] })));
  await page.route('**/api/v1/expenses?**', route => route.fulfill(json({ content: [], page: 0, size: 20, totalElements: 0,
    totalPages: 0, sort: 'REFERENCE_DATE', direction: 'ASC' })));
  const csv = '﻿"Descrição";"Categoria"\r\n"Água; luz";"Casa"\r\n';
  await page.route('**/api/v1/reports/expenses/export**', route => {
    const url = new URL(route.request().url());
    exportCalls.push(url);
    if (url.searchParams.get('status') === 'ALL') {
      route.fulfill(json({ code: 'EXPORT_LIMIT_EXCEEDED', message: 'A seleção tem 10.001 registros e a exportação aceita até '
        + '10.000. Reduza o período ou aplique filtros e exporte em partes.', fieldErrors: [], operationId: 'op' }, 422));
      return;
    }
    route.fulfill({ status: 200, body: csv, headers: { 'Content-Type': 'text/csv;charset=UTF-8', 'X-Export-Rows': '1',
      'Content-Disposition': 'attachment; filename="despesas_vencimento_2026-09-01_a_2026-09-30.csv"' } });
  });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/despesas');
  await page.getByLabel('Buscar na descrição').fill('água');
  await page.getByRole('button', { name: 'Aplicar filtros' }).click();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar CSV' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('despesas_vencimento_2026-09-01_a_2026-09-30.csv');
  const saved = await download.path();
  const bytes = (await import('node:fs')).readFileSync(saved!);
  expect(bytes.subarray(0, 3)).toEqual(Buffer.from([0xef, 0xbb, 0xbf]));
  expect(bytes.toString('utf8')).toBe(csv);
  await expect(page.getByTestId('csv-export-message')).toHaveText(
    'Arquivo despesas_vencimento_2026-09-01_a_2026-09-30.csv baixado com 1 registro.');
  expect(exportCalls[0].searchParams.get('search')).toBe('água');
  expect(exportCalls[0].searchParams.get('sort')).toBe('REFERENCE_DATE');
  expect(exportCalls[0].searchParams.has('page')).toBe(false);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  await page.locator('select[formcontrolname="status"]').last().selectOption('ALL');
  await page.getByRole('button', { name: 'Aplicar filtros' }).click();
  await page.getByRole('button', { name: 'Exportar CSV' }).click();
  await expect(page.getByTestId('csv-export-error')).toContainText('A seleção tem 10.001 registros');
  await expect(page.getByTestId('csv-export-message')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Exportar CSV' })).toBeEnabled();
});

test('H07.1 closes a month with pending entries only after the warning is confirmed', async ({ page }) => {
  // The fixture describes September 2026; the page opens on the current month of the space.
  await page.clock.setFixedTime(new Date('2026-09-29T13:00:00Z'));
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const indicators = { plannedCount: 3, plannedTotal: '1790.00', plannedEstimated: '180.00', paidCount: 1, paidTotal: '110.00',
    pendingCount: 2, pendingTotal: '1680.00', pendingEstimated: '180.00', overdueCount: 1, overdueTotal: '1500.00',
    overdueEstimated: '0.00', adjustmentIncrease: '0.00', adjustmentDiscount: '10.00', adjustmentNet: '-10.00' };
  const snapshot = {
    version: null, authorUserId: null, authorDisplayName: null, closedAt: null, businessDate: '2026-09-29',
    timeZone: 'America/Sao_Paulo', pendingAcknowledged: false, contentDigest: 'd1', indicators,
    categories: [{ categoryId: 'casa', categoryName: 'Casa', count: 2, plannedTotal: '1620.00', plannedEstimated: '0.00',
      paidTotal: '110.00', pendingCount: 1, pendingTotal: '1500.00' },
    { categoryId: null, categoryName: null, count: 1, plannedTotal: '180.00', plannedEstimated: '180.00', paidTotal: '0.00',
      pendingCount: 1, pendingTotal: '180.00' }],
    lines: [
      { expenseId: 'e1', description: 'Aluguel do apartamento com descrição longa para telas estreitas', origin: 'ONE_OFF',
        installmentNumber: null, installmentCount: null, referenceDate: '2026-09-10', dueDateInformed: true, status: 'PENDING',
        chargeAmount: '1500.00', estimated: false, paidAmount: null, adjustment: null, overdue: true, categoryId: 'casa', categoryName: 'Casa' },
      { expenseId: 'e2', description: 'Telefone', origin: 'ONE_OFF', installmentNumber: null, installmentCount: null,
        referenceDate: '2026-09-05', dueDateInformed: true, status: 'PAID', chargeAmount: '120.00', estimated: false,
        paidAmount: '110.00', adjustment: '-10.00', overdue: false, categoryId: 'casa', categoryName: 'Casa' },
      { expenseId: 'e3', description: 'Luz', origin: 'RECURRENCE', installmentNumber: null, installmentCount: null,
        referenceDate: '2026-09-20', dueDateInformed: true, status: 'PENDING', chargeAmount: '180.00', estimated: true,
        paidAmount: null, adjustment: null, overdue: false, categoryId: null, categoryName: null },
    ],
  };
  const month = (saved: unknown) => ({ month: '2026-09', periodStart: '2026-09-01', periodEnd: '2026-09-30', dateBasis: 'DUE_DATE',
    today: '2026-09-29', timeZone: 'America/Sao_Paulo', closable: true, status: saved ? 'UP_TO_DATE' : 'NOT_CLOSED',
    changes: [], saved, current: snapshot });
  const posts: { key: string | undefined; body: unknown }[] = [];
  await page.route('**/api/v1/reports/closings?*', route => route.fulfill(json({ year: 2026, closings: [] })));
  await page.route('**/api/v1/identity/me', route => route.fulfill(json({ userId: 'actor', timeZone: 'America/Sao_Paulo' })));
  await page.route('**/api/v1/auth/csrf', route => route.fulfill(json({ token: 't' })));
  await page.route('**/api/v1/reports/closings/**', route => {
    if (route.request().url().endsWith('/versions')) return route.fulfill(json({ month: '2026-09', currentVersion: 1,
      versions: [{ version: 1, authorUserId: 'actor', authorDisplayName: 'Diego', closedAt: '2026-09-29T13:00:00Z',
        businessDate: '2026-09-29', pendingAcknowledged: true, indicators, current: true }] }));
    if (route.request().method() === 'POST') {
      posts.push({ key: route.request().headers()['idempotency-key'], body: route.request().postDataJSON() });
      return route.fulfill(json(month({ ...snapshot, version: 1, authorUserId: 'actor', authorDisplayName: 'Diego',
        closedAt: '2026-09-29T13:00:00Z', pendingAcknowledged: true }), 201));
    }
    return route.fulfill(json(month(null)));
  });

  await page.setViewportSize({ width: 390, height: 844 });
  // The mocked closing is September 2026; pin the browser clock so the page selects that month on any run date.
  await page.clock.setFixedTime(new Date('2026-09-29T12:00:00-03:00'));
  await page.goto('/fechamento');
  await expect(page.getByRole('heading', { name: 'Fechamento do mês' })).toBeVisible();
  await expect(page.getByTestId('closing-status')).toContainText('Mês não fechado');
  await expect(page.getByTestId('current-pending-list')).toContainText('Aluguel do apartamento');
  await page.getByRole('button', { name: 'Fechar mês…' }).click();
  await expect(page.getByTestId('pending-warning')).toContainText('Há 2 conta(s) pendente(s)');
  await expect(page.getByRole('button', { name: 'Confirmar fechamento' })).toBeDisabled();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await page.getByLabel('Estou ciente das pendências e quero fechar mesmo assim.').check();
  await page.getByRole('button', { name: 'Confirmar fechamento' }).click();
  await expect(page.getByTestId('closing-status')).toContainText('Mês fechado');
  await expect(page.getByTestId('closing-status')).toContainText('Diego');
  await expect(page.getByTestId('saved-planned')).toHaveText(/R\$\s*1\.790,00/);
  expect(posts).toHaveLength(1);
  expect(posts[0].key).toMatch(/^[0-9a-f-]{36}$/);
  expect(posts[0].body).toEqual({ acknowledgePending: true });
});

test('H07.2 distinguishes the saved snapshot from current data changed after the closing', async ({ page }) => {
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const indicators = { plannedCount: 3, plannedTotal: '1790.00', plannedEstimated: '180.00', paidCount: 1, paidTotal: '110.00',
    pendingCount: 2, pendingTotal: '1680.00', pendingEstimated: '180.00', overdueCount: 1, overdueTotal: '1500.00',
    overdueEstimated: '0.00', adjustmentIncrease: '0.00', adjustmentDiscount: '10.00', adjustmentNet: '-10.00' };
  const snapshot = {
    version: null, authorUserId: null, authorDisplayName: null, closedAt: null, businessDate: '2026-09-29',
    timeZone: 'America/Sao_Paulo', pendingAcknowledged: false, contentDigest: 'd1', indicators,
    categories: [{ categoryId: 'casa', categoryName: 'Casa', count: 2, plannedTotal: '1620.00', plannedEstimated: '0.00',
      paidTotal: '110.00', pendingCount: 1, pendingTotal: '1500.00' },
    { categoryId: null, categoryName: null, count: 1, plannedTotal: '180.00', plannedEstimated: '180.00', paidTotal: '0.00',
      pendingCount: 1, pendingTotal: '180.00' }],
    lines: [
      { expenseId: 'e1', description: 'Aluguel do apartamento com descrição longa para telas estreitas', origin: 'ONE_OFF',
        installmentNumber: null, installmentCount: null, referenceDate: '2026-09-10', dueDateInformed: true, status: 'PENDING',
        chargeAmount: '1500.00', estimated: false, paidAmount: null, adjustment: null, overdue: true, categoryId: 'casa', categoryName: 'Casa' },
      { expenseId: 'e2', description: 'Telefone', origin: 'ONE_OFF', installmentNumber: null, installmentCount: null,
        referenceDate: '2026-09-05', dueDateInformed: true, status: 'PAID', chargeAmount: '120.00', estimated: false,
        paidAmount: '110.00', adjustment: '-10.00', overdue: false, categoryId: 'casa', categoryName: 'Casa' },
      { expenseId: 'e3', description: 'Luz', origin: 'RECURRENCE', installmentNumber: null, installmentCount: null,
        referenceDate: '2026-09-20', dueDateInformed: true, status: 'PENDING', chargeAmount: '180.00', estimated: true,
        paidAmount: null, adjustment: null, overdue: false, categoryId: null, categoryName: null },
    ],
  };
  const month = (saved: unknown) => ({ month: '2026-09', periodStart: '2026-09-01', periodEnd: '2026-09-30', dateBasis: 'DUE_DATE',
    today: '2026-09-29', timeZone: 'America/Sao_Paulo', closable: true, status: saved ? 'UP_TO_DATE' : 'NOT_CLOSED',
    changes: [], saved, current: snapshot });
  const saved = { ...snapshot, version: 1, authorUserId: 'actor', authorDisplayName: 'Diego',
    closedAt: '2026-09-29T13:00:00Z', pendingAcknowledged: true };
  const paid = { ...snapshot.lines[0], status: 'PAID', paidAmount: '1500.00', adjustment: '0.00', overdue: false };
  const current = { ...snapshot, contentDigest: 'd2', indicators: { ...indicators, paidCount: 2, paidTotal: '1610.00',
    pendingCount: 1, pendingTotal: '180.00', overdueCount: 0, overdueTotal: '0.00' }, lines: [paid, ...snapshot.lines.slice(1)] };
  await page.route('**/api/v1/identity/me', route => route.fulfill(json({ userId: 'actor', timeZone: 'America/Sao_Paulo' })));
  await page.route('**/api/v1/reports/closings?*', route => route.fulfill(json({ year: 2026, closings: [
    { month: '2026-08', version: 1, authorDisplayName: 'Ana', closedAt: '2026-09-01T12:00:00Z', status: 'UP_TO_DATE' },
    { month: '2026-09', version: 1, authorDisplayName: 'Diego', closedAt: '2026-09-29T13:00:00Z', status: 'OUTDATED' }] })));
  await page.route('**/api/v1/reports/closings/**', route => route.fulfill(json(route.request().url().endsWith('/versions')
    ? { month: '2026-09', currentVersion: 1, versions: [{ version: 1, authorUserId: 'actor', authorDisplayName: 'Diego',
      closedAt: '2026-09-29T13:00:00Z', businessDate: '2026-09-29', pendingAcknowledged: true, indicators, current: true }] }
    : { ...month(saved), status: 'OUTDATED', current, changes: [{ kind: 'CHANGED', expenseId: 'e1',
      fields: ['SITUATION', 'PAID_AMOUNT'], saved: snapshot.lines[0], current: paid }] })));

  await page.setViewportSize({ width: 390, height: 844 });
  // The mocked closing is September 2026; pin the browser clock so the page selects that month on any run date.
  await page.clock.setFixedTime(new Date('2026-09-29T12:00:00-03:00'));
  await page.goto('/fechamento');
  await expect(page.getByTestId('closing-outdated')).toContainText('1 diferença(s)');
  await expect(page.getByTestId('closing-changes')).toContainText('Situação: Pendente → Paga');
  await expect(page.getByTestId('saved-pending')).toHaveText(/R\$\s*1\.680,00/);
  await expect(page.getByTestId('current-pending')).toHaveText(/R\$\s*180,00/);
  await expect(page.getByText('Retrato salvo (versão 1, vigente)')).toBeVisible();
  await expect(page.getByTestId('closing-item-2026-09')).toContainText('Alterado depois');
  await expect(page.getByTestId('closing-item-2026-08')).toContainText('Atualizado');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('H07.3 generates a new version and still shows the first one as it was saved', async ({ page }) => {
  // The fixture describes September 2026; the page opens on the current month of the space.
  await page.clock.setFixedTime(new Date('2026-09-29T13:00:00Z'));
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const indicators = { plannedCount: 3, plannedTotal: '1790.00', plannedEstimated: '180.00', paidCount: 1, paidTotal: '110.00',
    pendingCount: 2, pendingTotal: '1680.00', pendingEstimated: '180.00', overdueCount: 1, overdueTotal: '1500.00',
    overdueEstimated: '0.00', adjustmentIncrease: '0.00', adjustmentDiscount: '10.00', adjustmentNet: '-10.00' };
  const snapshot = {
    version: null, authorUserId: null, authorDisplayName: null, closedAt: null, businessDate: '2026-09-29',
    timeZone: 'America/Sao_Paulo', pendingAcknowledged: false, contentDigest: 'd1', indicators,
    categories: [{ categoryId: 'casa', categoryName: 'Casa', count: 2, plannedTotal: '1620.00', plannedEstimated: '0.00',
      paidTotal: '110.00', pendingCount: 1, pendingTotal: '1500.00' },
    { categoryId: null, categoryName: null, count: 1, plannedTotal: '180.00', plannedEstimated: '180.00', paidTotal: '0.00',
      pendingCount: 1, pendingTotal: '180.00' }],
    lines: [
      { expenseId: 'e1', description: 'Aluguel do apartamento com descrição longa para telas estreitas', origin: 'ONE_OFF',
        installmentNumber: null, installmentCount: null, referenceDate: '2026-09-10', dueDateInformed: true, status: 'PENDING',
        chargeAmount: '1500.00', estimated: false, paidAmount: null, adjustment: null, overdue: true, categoryId: 'casa', categoryName: 'Casa' },
      { expenseId: 'e2', description: 'Telefone', origin: 'ONE_OFF', installmentNumber: null, installmentCount: null,
        referenceDate: '2026-09-05', dueDateInformed: true, status: 'PAID', chargeAmount: '120.00', estimated: false,
        paidAmount: '110.00', adjustment: '-10.00', overdue: false, categoryId: 'casa', categoryName: 'Casa' },
      { expenseId: 'e3', description: 'Luz', origin: 'RECURRENCE', installmentNumber: null, installmentCount: null,
        referenceDate: '2026-09-20', dueDateInformed: true, status: 'PENDING', chargeAmount: '180.00', estimated: true,
        paidAmount: null, adjustment: null, overdue: false, categoryId: null, categoryName: null },
    ],
  };
  const month = (saved: unknown) => ({ month: '2026-09', periodStart: '2026-09-01', periodEnd: '2026-09-30', dateBasis: 'DUE_DATE',
    today: '2026-09-29', timeZone: 'America/Sao_Paulo', closable: true, status: saved ? 'UP_TO_DATE' : 'NOT_CLOSED',
    changes: [], saved, current: snapshot });
  const v1 = { ...snapshot, version: 1, authorUserId: 'actor', authorDisplayName: 'Diego',
    closedAt: '2026-09-29T13:00:00Z', pendingAcknowledged: true };
  const paid = { ...snapshot.lines[0], status: 'PAID', paidAmount: '1500.00', adjustment: '0.00', overdue: false };
  const current = { ...snapshot, contentDigest: 'd2', indicators: { ...indicators, paidCount: 2, paidTotal: '1610.00',
    pendingCount: 1, pendingTotal: '180.00', overdueCount: 0, overdueTotal: '0.00' }, lines: [paid, ...snapshot.lines.slice(1)] };
  const v2 = { ...current, version: 2, authorUserId: 'guest', authorDisplayName: 'Ana', closedAt: '2026-09-29T15:00:00Z' };
  const item = (s: typeof v1, isCurrent: boolean) => ({ version: s.version, authorUserId: s.authorUserId,
    authorDisplayName: s.authorDisplayName, closedAt: s.closedAt, businessDate: '2026-09-29', pendingAcknowledged: true,
    indicators: s.indicators, current: isCurrent });
  let generated = false;
  const posts: { key: string | undefined; body: unknown }[] = [];
  await page.route('**/api/v1/identity/me', route => route.fulfill(json({ userId: 'actor', timeZone: 'America/Sao_Paulo' })));
  await page.route('**/api/v1/auth/csrf', route => route.fulfill(json({ token: 't' })));
  await page.route('**/api/v1/reports/closings?*', route => route.fulfill(json({ year: 2026, closings: [] })));
  await page.route('**/api/v1/reports/closings/**', route => {
    const url = route.request().url();
    if (route.request().method() === 'POST') {
      posts.push({ key: route.request().headers()['idempotency-key'], body: route.request().postDataJSON() });
      generated = true;
      return route.fulfill(json({ ...month(v2), current: v2, status: 'UP_TO_DATE', changes: [] }, 201));
    }
    if (url.endsWith('/versions')) return route.fulfill(json({ month: '2026-09', currentVersion: generated ? 2 : 1,
      versions: generated ? [item(v1, false), item(v2, true)] : [item(v1, true)] }));
    if (url.endsWith('/versions/1')) return route.fulfill(json({ month: '2026-09', currentVersion: 2, current: false, snapshot: v1 }));
    return route.fulfill(json({ ...month(v1), status: 'OUTDATED', current, changes: [{ kind: 'CHANGED', expenseId: 'e1',
      fields: ['SITUATION', 'PAID_AMOUNT'], saved: snapshot.lines[0], current: paid }] }));
  });

  await page.setViewportSize({ width: 390, height: 844 });
  // The mocked closing is September 2026; pin the browser clock so the page selects that month on any run date.
  await page.clock.setFixedTime(new Date('2026-09-29T12:00:00-03:00'));
  await page.goto('/fechamento');
  await expect(page.getByTestId('closing-outdated')).toBeVisible();
  await page.getByRole('button', { name: 'Gerar nova versão…' }).click();
  await expect(page.getByRole('heading', { name: 'Gerar a versão 2 de Setembro de 2026' })).toBeVisible();
  await page.getByLabel('Estou ciente das pendências e quero fechar mesmo assim.').check();
  await page.getByRole('button', { name: 'Gerar versão 2' }).click();
  await expect(page.getByTestId('closing-success')).toContainText('Versão 2 de Setembro de 2026 gerada');
  await expect(page.getByTestId('closing-status')).toContainText('versão 2 (vigente)');
  await expect(page.getByTestId('version-2')).toContainText('Vigente');
  await page.getByTestId('version-1').getByRole('button', { name: 'Ver retrato' }).click();
  await expect(page.getByTestId('old-version')).toContainText('Versão 1 — anterior');
  await expect(page.getByTestId('version-paid')).toHaveText(/R\$\s*110,00/);
  await expect(page.getByTestId('saved-paid')).toHaveText(/R\$\s*1\.610,00/);
  expect(posts).toHaveLength(1);
  expect(posts[0].key).toMatch(/^[0-9a-f-]{36}$/);
  expect(posts[0].body).toEqual({ expectedVersion: 1, acknowledgePending: true });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('H08.1 registers the number, an explicit consent and activation, and separates the channel from the provider', async ({ page }) => {
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const provider = { available: false, code: 'PROVIDER_DISABLED',
    message: 'O envio real pela Evolution API está desligado na configuração do servidor. A configuração fica salva e nenhum resumo é enviado pelo WhatsApp.' };
  const base = { canManage: true, timeZone: 'America/Sao_Paulo', updatedAt: '2026-09-29T12:00:00Z',
    schedule: { firstTime: '09:00', secondTime: '18:00', defaultFirstTime: '09:00', defaultSecondTime: '18:00' } };
  const whatsapp = { hasRecipient: false, recipient: null, recipientFormatted: null, recipientLastDigits: null, enabled: false,
    consent: { active: false, grantedAt: null, grantedByDisplayName: null, recipientLastDigits: null }, provider,
    state: 'RECIPIENT_REQUIRED', consentTextVersion: 'WHATSAPP-RESUMOS-V1',
    consentText: 'Autorizo o account_Manager a enviar, a partir do número dedicado do aplicativo, resumos de contas a vencer e vencidas para o meu WhatsApp neste número.' };
  const number = { hasRecipient: true, recipient: '+5511987654321', recipientFormatted: '+55 11 98765-4321', recipientLastDigits: '4321' };
  const consent = { active: true, grantedAt: '2026-09-29T12:00:00Z', grantedByDisplayName: 'Diego', recipientLastDigits: '4321' };
  let current: Record<string, unknown> = { ...base, version: 0, whatsapp };
  const writes: { path: string; key: string | undefined; body: unknown }[] = [];
  await page.route('**/api/v1/auth/csrf', route => route.fulfill(json({ token: 't' })));
  await page.route('**/api/v1/notifications/settings**', route => {
    const request = route.request();
    if (request.method() === 'GET') return route.fulfill(json(current));
    const path = new URL(request.url()).pathname.replace('/api/v1/notifications/settings', '');
    writes.push({ path, key: request.headers()['idempotency-key'], body: request.postDataJSON() });
    if (path === '/schedule') current = { ...current, version: 1, schedule: { ...base.schedule, firstTime: '08:30', secondTime: '20:00' } };
    if (path === '/whatsapp/recipient') current = { ...current, version: 2, whatsapp: { ...whatsapp, ...number, state: 'CONSENT_REQUIRED' } };
    if (path === '/whatsapp/consent') current = { ...current, version: 3, whatsapp: { ...whatsapp, ...number, consent, state: 'DISABLED' } };
    if (path === '/whatsapp/channel') current = { ...current, version: 4, whatsapp: { ...whatsapp, ...number, consent, enabled: true, state: 'PROVIDER_UNAVAILABLE' } };
    return route.fulfill(json(current));
  });
  // Registered last so it takes precedence over the settings route above.
  await page.route('**/api/v1/notifications/settings/events', route => route.fulfill(json({ items: [] })));

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/lembretes');
  await expect(page.getByRole('heading', { name: 'Lembretes e WhatsApp' })).toBeVisible();
  await expect(page.getByTestId('reminders-explain')).toContainText('somente para o administrador');
  await expect(page.getByTestId('whatsapp-state')).toHaveAttribute('data-state', 'RECIPIENT_REQUIRED');
  await page.getByLabel('Primeiro horário').fill('08:30');
  await page.getByLabel('Segundo horário').fill('20:00');
  await page.getByRole('button', { name: 'Salvar horários' }).click();
  await expect(page.getByTestId('settings-success')).toContainText('08:30 e 20:00');
  await page.getByLabel('Seu celular com DDD').fill('(11) 98765-4321');
  await page.getByRole('button', { name: 'Salvar número' }).click();
  await expect(page.getByTestId('recipient')).toHaveText('+55 11 98765-4321');
  await expect(page.getByRole('button', { name: 'Ativar canal' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Autorizar recebimento…' }).click();
  await expect(page.getByTestId('consent-text')).toContainText('Autorizo');
  await page.getByLabel('Li e autorizo o envio para este número.').check();
  await page.getByRole('button', { name: 'Registrar consentimento' }).click();
  await expect(page.getByTestId('consent-status')).toContainText('Registrado por Diego');
  await page.getByRole('button', { name: 'Ativar canal' }).click();
  await expect(page.getByTestId('whatsapp-state')).toHaveAttribute('data-state', 'PROVIDER_UNAVAILABLE');
  await expect(page.getByTestId('whatsapp-state')).toContainText('envio pela Evolution API está desligado ou incompleto');
  expect(writes.map(write => write.path)).toEqual(['/schedule', '/whatsapp/recipient', '/whatsapp/consent', '/whatsapp/channel']);
  expect(writes.map(write => write.body)).toEqual([
    { expectedVersion: 0, firstTime: '08:30', secondTime: '20:00' },
    { expectedVersion: 1, phone: '(11) 98765-4321' },
    { expectedVersion: 2, phone: '+5511987654321', accepted: true },
    { expectedVersion: 3, enabled: true },
  ]);
  expect(new Set(writes.map(write => write.key)).size).toBe(4);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('H08.2 simulates a slot with the calendar of the server and opens a summary by its link', async ({ page }) => {
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const item = (position: number, label: string, amount: string, dueDate: string, extra: Record<string, unknown> = {}) => ({
    position, expenseId: `e${position}`, recurrenceId: null, description: label, label, amount, dueDate, estimated: false,
    overdue: false, forecast: false, origin: 'ONE_OFF', installmentNumber: null, installmentCount: null, ...extra });
  const items = [item(1, 'Aluguel', '1500.00', '2026-10-01', { overdue: true }),
    item(2, 'Luz', '90.00', '2026-10-06', { estimated: true, origin: 'RECURRENCE' }),
    item(3, 'Geladeira (3/10)', '300.00', '2026-10-07', { origin: 'INSTALLMENT', installmentNumber: 3, installmentCount: 10 }),
    item(4, 'Internet', '120.00', '2026-10-08', { forecast: true, expenseId: null, recurrenceId: 'r1', origin: 'RECURRENCE_FORECAST' }),
    item(5, 'Água', '80.00', '2026-10-09'), item(6, 'Gás', '60.00', '2026-10-10'), item(7, 'Escola', '900.00', '2026-10-10')];
  const summary = (id: string | null) => ({ id, date: '2026-10-05', slot: 'FIRST', scheduledTime: '09:00', timeZone: 'America/Sao_Paulo',
    generatedAt: id ? '2026-10-05T12:00:05Z' : null, count: 7, total: '3050.00', estimatedCount: 1, estimatedTotal: '90.00',
    overdueCount: 1, detailCount: 5, remaining: 2, items, link: id ? `http://localhost/lembretes/resumos/${id}` : null,
    text: 'Contas a pagar — 05/10/2026, 09:00\n7 contas, total R$ 3.050,00', channels: [
      { channel: 'IN_APP', status: 'PLANNED', reason: null }, { channel: 'WHATSAPP', status: 'SKIPPED', reason: 'PROVIDER_UNAVAILABLE' }] });
  const requests: string[] = [];
  await page.route('**/api/v1/notifications/reminders/preview**', route => {
    const url = new URL(route.request().url());
    requests.push(`${url.searchParams.get('date') ?? ''}/${url.searchParams.get('slot')}`);
    if (url.searchParams.get('slot') === 'SECOND') return route.fulfill(json({ date: '2026-10-12', slot: 'SECOND',
      scheduledTime: '18:00', timeZone: 'America/Sao_Paulo', today: '2026-10-05', summary: null }));
    return route.fulfill(json({ date: '2026-10-05', slot: 'FIRST', scheduledTime: '09:00', timeZone: 'America/Sao_Paulo',
      today: '2026-10-05', summary: summary(null) }));
  });
  await page.route('**/api/v1/notifications/reminders/summaries/**', route => route.request().url().endsWith('/whatsapp')
    ? route.fulfill(json({ code: 'NOTIFICATION_ADMINISTRATOR_REQUIRED', message: 'x' }, 403)) : route.fulfill(json(summary('s1'))));

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/lembretes/previa');
  await expect(page.getByTestId('calendar-explain')).toContainText('até daqui a cinco dias');
  await expect(page.getByTestId('preview-heading')).toContainText('Primeiro horário de 05/10/2026, 09:00');
  await expect(page.getByTestId('summary-total')).toContainText('3.050,00');
  await expect(page.getByTestId('summary-details').locator('li')).toHaveCount(5);
  await expect(page.getByTestId('summary-details').locator('li').first()).toContainText('Atrasada');
  await expect(page.getByTestId('summary-remaining')).toHaveText('e mais 2 contas');
  await expect(page.getByTestId('summary-items').locator('li')).toHaveCount(7);
  await expect(page.getByTestId('summary-channels')).toContainText('envio pela Evolution API desligado ou incompleto');
  await page.getByTestId('preview-date').fill('2026-10-12');
  await page.getByTestId('preview-second').check();
  await page.getByTestId('preview-submit').click();
  await expect(page.getByTestId('preview-empty')).toContainText('nenhum resumo seria gerado');
  expect(requests).toEqual(['/FIRST', '2026-10-12/SECOND']);
  let overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  await page.goto('/lembretes/resumos/s1');
  await expect(page.getByTestId('summary-heading')).toContainText('Primeiro horário de 05/10/2026, 09:00');
  await expect(page.getByTestId('summary-items')).toContainText('Escola');
  overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('H08.3 lists the member notifications, reads, dismisses and opens a summary without paying anything', async ({ page }) => {
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const notice = (id: string, extra: Record<string, unknown> = {}) => ({ id, type: 'REMINDER_SUMMARY',
    title: 'Contas a pagar: primeiro horário de 05/10, 09:00', message: '7 contas, total R$ 3.050,00, 1 atrasada. Abra para ver todas.',
    createdAt: '2026-10-05T12:00:05Z', readAt: null, dismissedAt: null, failure: null,
    summary: { id: 's1', date: '2026-10-05', slot: 'FIRST', scheduledTime: '09:00', timeZone: 'America/Sao_Paulo', count: 7,
      total: '3050.00', estimatedCount: 0, estimatedTotal: '0.00', overdueCount: 1, remaining: 2, link: 'http://localhost/lembretes/resumos/s1' },
    ...extra });
  const state = { read: new Set<string>(), dismissed: new Set<string>() };
  const all = [notice('n1'), notice('f1', { type: 'WHATSAPP_DELIVERY_FAILURE', title: 'WhatsApp não enviado: resumo de 05/10, 09:00',
    message: 'O envio pelo WhatsApp não está disponível no momento. O resumo continua disponível aqui no aplicativo.',
    failure: { code: 'PROVIDER_UNAVAILABLE', message: 'x' } })];
  const current = (n: Record<string, unknown>) => ({ ...n, readAt: state.read.has(n['id'] as string) ? '2026-10-05T13:00:00Z' : null,
    dismissedAt: state.dismissed.has(n['id'] as string) ? '2026-10-05T13:01:00Z' : null });
  const posts: string[] = [];
  await page.route('**/api/v1/auth/csrf', route => route.fulfill(json({ headerName: 'X-XSRF-TOKEN' })));
  await page.route('**/api/v1/notifications/inbox?**', route => {
    const view = new URL(route.request().url()).searchParams.get('view');
    const items = all.map(current).filter(n => (n.dismissedAt !== null) === (view === 'DISMISSED'));
    return route.fulfill(json({ items, page: 0, size: 20, totalItems: items.length, totalPages: items.length ? 1 : 0,
      unreadCount: all.map(current).filter(n => !n.readAt).length, view }));
  });
  await page.route('**/api/v1/notifications/inbox/*/*', route => {
    const [, id, action] = new URL(route.request().url()).pathname.match(/inbox\/([^/]+)\/([^/]+)$/)!;
    posts.push(`${route.request().method()} ${id} ${action}`);
    state.read.add(id);
    if (action === 'dismiss') state.dismissed.add(id);
    return route.fulfill(json(current(all.find(n => n.id === id)!)));
  });
  await page.route('**/api/v1/notifications/reminders/summaries/**', route => route.fulfill(json({ id: 's1', date: '2026-10-05',
    slot: 'FIRST', scheduledTime: '09:00', timeZone: 'America/Sao_Paulo', generatedAt: '2026-10-05T12:00:05Z', count: 1, total: '1500.00',
    estimatedCount: 0, estimatedTotal: '0.00', overdueCount: 1, detailCount: 1, remaining: 0, link: 'http://localhost/lembretes/resumos/s1',
    text: 'Contas a pagar', channels: [{ channel: 'IN_APP', status: 'PLANNED', reason: null }],
    items: [{ position: 1, expenseId: 'e1', recurrenceId: null, description: 'Aluguel', label: 'Aluguel', amount: '1500.00',
      dueDate: '2026-10-01', estimated: false, overdue: true, forecast: false, origin: 'ONE_OFF', installmentNumber: null,
      installmentCount: null, currentStatus: 'PAID', currentDueDate: '2026-10-01' }] })));

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/avisos');
  await expect(page.getByTestId('inbox-explain')).toContainText('nenhuma conta é paga');
  await expect(page.getByTestId('inbox-item')).toHaveCount(2);
  await expect(page.getByTestId('inbox-unread')).toHaveText('2 não lidos');
  await expect(page.getByText('Somente administrador')).toBeVisible();
  await page.getByTestId('inbox-read').first().click();
  await expect(page.getByTestId('inbox-unread')).toHaveText('1 não lido');
  await page.getByTestId('inbox-dismiss').nth(1).click();
  await expect(page.getByTestId('inbox-item')).toHaveCount(1);
  await page.getByTestId('inbox-dismissed').click();
  await expect(page.getByTestId('inbox-item')).toContainText('dispensado');
  await page.getByTestId('inbox-active').click();
  let overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await page.getByTestId('inbox-open').click();
  await expect(page).toHaveURL(/\/lembretes\/resumos\/s1$/);
  await expect(page.getByTestId('summary-current')).toHaveText('Agora: paga');
  await expect(page.getByRole('link', { name: 'Abrir conta' })).toHaveAttribute('href', '/despesas?despesa=e1');
  expect(posts).toEqual(['POST n1 read', 'POST f1 dismiss']);
  overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('H08.4 sends the administrator test and tracks a summary on WhatsApp without calling acceptance a delivery', async ({ page }) => {
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const settings = { canManage: true, timeZone: 'America/Sao_Paulo', version: 3, updatedAt: '2026-10-05T11:00:00Z',
    schedule: { firstTime: '09:00', secondTime: '18:00', defaultFirstTime: '09:00', defaultSecondTime: '18:00' },
    whatsapp: { hasRecipient: true, recipient: '+5511987654321', recipientFormatted: '+55 11 98765-4321', recipientLastDigits: '4321',
      enabled: true, consent: { active: true, grantedAt: '2026-10-05T10:00:00Z', grantedByDisplayName: 'Admin', recipientLastDigits: '4321' },
      provider: { available: true, code: 'PROVIDER_READY', message: 'Envio pela Evolution API configurado.' }, state: 'READY',
      consentTextVersion: 'WHATSAPP-RESUMOS-V1', consentText: 'Autorizo.' } };
  const delivery = (state: string, stateMessage: string, extra: Record<string, unknown> = {}) => ({ state, stateMessage,
    kind: 'SUMMARY', reason: null, reasonMessage: null, recipientMasked: '+55 ** *****-4321', itemCount: 2,
    createdAt: '2026-10-05T12:00:10Z', attemptedAt: '2026-10-05T12:00:10Z', acceptedAt: '2026-10-05T12:00:11Z', sentAt: null,
    deliveredAt: null, readAt: null, failedAt: null, attempts: [], ...extra });
  const keys: string[] = [];
  await page.route('**/api/v1/auth/csrf', route => route.fulfill(json({ token: 't' })));
  await page.route('**/api/v1/notifications/settings**', route => route.fulfill(json(settings)));
  await page.route('**/api/v1/notifications/settings/events', route => route.fulfill(json({ items: [] })));
  await page.route('**/api/v1/notifications/settings/whatsapp/test-message', route => {
    keys.push(route.request().headers()['idempotency-key']);
    return route.fulfill(json(delivery('ACCEPTED', 'Aceito pela Evolution API. A entrega ainda não foi confirmada.', { kind: 'TEST', itemCount: null })));
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/lembretes');
  await expect(page.getByTestId('whatsapp-state')).toHaveAttribute('data-state', 'READY');
  await expect(page.getByTestId('whatsapp-state')).toContainText('Aceite da Evolution API não é entrega');
  await page.getByTestId('send-test').click();
  await expect(page.getByTestId('test-result')).toHaveAttribute('data-state', 'ACCEPTED');
  await expect(page.getByTestId('test-result')).toContainText('A entrega ainda não foi confirmada');
  expect(keys).toHaveLength(1);
  let overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  const item = (position: number, label: string) => ({ position, expenseId: `e${position}`, recurrenceId: null, description: label,
    label, amount: '10.00', dueDate: '2026-10-05', estimated: false, overdue: false, forecast: false, origin: 'ONE_OFF',
    installmentNumber: null, installmentCount: null, currentStatus: 'PENDING', currentDueDate: '2026-10-05' });
  await page.route('**/api/v1/notifications/reminders/summaries/**', route => route.request().url().endsWith('/whatsapp')
    ? route.fulfill(json(delivery('DELIVERED', 'Entregue no WhatsApp do administrador.', { sentAt: '2026-10-05T12:00:15Z',
      deliveredAt: '2026-10-05T12:01:00Z' })))
    : route.fulfill(json({ id: 's1', date: '2026-10-05', slot: 'FIRST', scheduledTime: '09:00', timeZone: 'America/Sao_Paulo',
      generatedAt: '2026-10-05T12:00:05Z', count: 2, total: '20.00', estimatedCount: 0, estimatedTotal: '0.00', overdueCount: 0,
      detailCount: 2, remaining: 0, items: [item(1, 'Luz'), item(2, 'Água')], link: 'http://localhost/lembretes/resumos/s1',
      text: 'Contas a pagar', channels: [{ channel: 'IN_APP', status: 'PLANNED', reason: null },
        { channel: 'WHATSAPP', status: 'PLANNED', reason: null }] })));
  await page.goto('/lembretes/resumos/s1');
  await expect(page.getByTestId('whatsapp-delivery')).toHaveAttribute('data-state', 'DELIVERED');
  await expect(page.getByTestId('whatsapp-delivery-steps').locator('li')).toHaveCount(4);
  await expect(page.getByTestId('whatsapp-delivery-steps')).toContainText('Aceito pela Evolution API');
  await expect(page.getByTestId('whatsapp-delivery-steps')).toContainText('Entregue');
  await expect(page.getByTestId('whatsapp-delivery')).toContainText('Aceito pela Evolution API não significa entregue');
  overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('H08.5 shows a suspended channel with its correction and a summary waiting for its next attempt', async ({ page }) => {
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const whatsapp = { hasRecipient: true, recipient: '+5511987654321', recipientFormatted: '+55 11 98765-4321', recipientLastDigits: '4321',
    enabled: false, consent: { active: true, grantedAt: '2026-10-05T10:00:00Z', grantedByDisplayName: 'Admin', recipientLastDigits: '4321' },
    provider: { available: true, code: 'PROVIDER_READY', message: 'Envio pela Evolution API configurado.' }, state: 'SUSPENDED',
    suspension: { reason: 'RECIPIENT_INVALID', suspendedAt: '2026-10-05T12:00:12Z',
      message: 'O número não pôde receber mensagens. Confira o número com o administrador e reative o canal.' },
    consentTextVersion: 'WHATSAPP-RESUMOS-V1', consentText: 'Autorizo.' };
  let settings: Record<string, unknown> = { canManage: true, timeZone: 'America/Sao_Paulo', version: 4, updatedAt: '2026-10-05T12:00:12Z',
    schedule: { firstTime: '09:00', secondTime: '18:00', defaultFirstTime: '09:00', defaultSecondTime: '18:00' }, whatsapp };
  const writes: string[] = [];
  await page.route('**/api/v1/auth/csrf', route => route.fulfill(json({ token: 't' })));
  await page.route('**/api/v1/notifications/settings**', route => {
    if (route.request().method() !== 'GET') {
      writes.push(new URL(route.request().url()).pathname);
      settings = { ...settings, version: 5, whatsapp: { ...whatsapp, enabled: true, state: 'READY', suspension: null } };
    }
    return route.fulfill(json(settings));
  });
  await page.route('**/api/v1/notifications/settings/events', route => route.fulfill(json({ items: [{ type: 'CHANNEL_SUSPENDED',
    actorDisplayName: 'Sistema', occurredAt: '2026-10-05T12:00:12Z', fromVersion: 3, toVersion: 4, detail: 'Canal suspenso' }] })));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/lembretes');
  await expect(page.getByTestId('whatsapp-state')).toHaveAttribute('data-state', 'SUSPENDED');
  await expect(page.getByTestId('suspension')).toContainText('reative o canal');
  await expect(page.getByTestId('channel-status')).toHaveText('Suspenso');
  await expect(page.getByTestId('recipient')).toHaveText('+55 11 98765-4321');
  await page.getByTestId('enable-channel').filter({ hasText: 'Reativar canal' }).click();
  await expect(page.getByTestId('whatsapp-state')).toHaveAttribute('data-state', 'READY');
  await expect(page.getByTestId('suspension')).toHaveCount(0);
  expect(writes).toEqual(['/api/v1/notifications/settings/whatsapp/channel']);
  let overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  await page.route('**/api/v1/notifications/reminders/summaries/**', route => route.request().url().endsWith('/whatsapp')
    ? route.fulfill(json({ state: 'RETRY_WAITING', stateMessage: 'A Evolution API não recebeu a mensagem. Uma nova tentativa está marcada.',
      kind: 'SUMMARY', reason: 'PROVIDER_UNAVAILABLE', reasonMessage: null, recipientMasked: '+55 ** *****-4321', itemCount: 1,
      createdAt: '2026-10-05T12:00:05Z', attemptedAt: '2026-10-05T12:01:10Z', acceptedAt: null, sentAt: null, deliveredAt: null,
      readAt: null, failedAt: null, nextAttemptAt: '2026-10-05T12:06:10Z', reconciledAt: null,
      attempts: [{ number: 1, startedAt: '2026-10-05T12:00:10Z', finishedAt: '2026-10-05T12:00:11Z', outcome: 'FAILED' },
        { number: 2, startedAt: '2026-10-05T12:01:10Z', finishedAt: '2026-10-05T12:01:11Z', outcome: 'FAILED' }] }))
    : route.fulfill(json({ id: 's1', date: '2026-10-05', slot: 'FIRST', scheduledTime: '09:00', timeZone: 'America/Sao_Paulo',
      generatedAt: '2026-10-05T12:00:05Z', count: 1, total: '10.00', estimatedCount: 0, estimatedTotal: '0.00', overdueCount: 0,
      detailCount: 1, remaining: 0, items: [{ position: 1, expenseId: 'e1', recurrenceId: null, description: 'Luz', label: 'Luz',
        amount: '10.00', dueDate: '2026-10-05', estimated: false, overdue: false, forecast: false, origin: 'ONE_OFF',
        installmentNumber: null, installmentCount: null, currentStatus: 'PENDING', currentDueDate: '2026-10-05' }],
      link: 'http://localhost/lembretes/resumos/s1', text: 'Contas a pagar', channels: [{ channel: 'IN_APP', status: 'PLANNED', reason: null },
        { channel: 'WHATSAPP', status: 'PLANNED', reason: null }] })));
  await page.goto('/lembretes/resumos/s1');
  await expect(page.getByTestId('whatsapp-delivery')).toHaveAttribute('data-state', 'RETRY_WAITING');
  await expect(page.getByTestId('whatsapp-delivery-steps')).toContainText('Próxima tentativa');
  await expect(page.getByTestId('whatsapp-attempts').locator('li')).toHaveCount(2);
  await expect(page.getByTestId('whatsapp-attempts')).toContainText('Tentativa 2');
  await expect(page.getByTestId('whatsapp-attempts')).toContainText('não recebida pela Evolution API');
  await expect(page.getByRole('button', { name: /reenviar/i })).toHaveCount(0);
  overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('H09.1 navigates on a phone by keyboard and adds an expense from the quick action', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  await page.route('**/api/v1/identity/me', route => route.fulfill(json({ userId: 'actor', displayName: 'Diego',
    email: 'diego@example.com', spaceId: 's', spaceName: 'Minha casa', role: 'ADMINISTRATOR', currency: 'BRL',
    locale: 'pt-BR', timeZone: 'America/Sao_Paulo' })));
  await page.route('**/api/v1/identity/members', route => route.fulfill(json([{ userId: 'actor', displayName: 'Diego', currentUser: true }])));
  await page.route('**/api/v1/categories**', route => route.fulfill(json([])));
  await page.route('**/api/v1/auth/csrf', route => route.fulfill(json({ headerName: 'X-XSRF-TOKEN' })));
  await page.route('**/api/v1/expenses/filter-options', route => route.fulfill(json({ responsiblePeople: [], payerPeople: [] })));
  const created: unknown[] = [];
  await page.route('**/api/v1/expenses?**', route => route.fulfill(json({ content: [], page: 0, size: 20,
    totalElements: 0, totalPages: 0, sort: 'REFERENCE_DATE', direction: 'ASC' })));
  await page.route('**/api/v1/expenses', async route => {
    created.push(route.request().postDataJSON());
    await route.fulfill(json({ id: 'new' }, 201));
  });
  await page.route('**/api/v1/notifications/inbox**', route => route.fulfill(json({ items: [], page: 0, size: 20,
    totalItems: 0, totalPages: 0, unreadCount: 0, view: 'ACTIVE' })));

  await page.goto('/entrar');
  await expect(page.getByRole('heading', { name: 'Olá, Diego' })).toBeVisible();
  const navigation = page.getByRole('navigation', { name: 'Seções' });
  const menu = page.getByRole('button', { name: 'Abrir menu de seções' });
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(navigation).toBeHidden();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Ir para o conteúdo' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(menu).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(navigation).toBeVisible();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(navigation.getByRole('link', { name: /Painel/ })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(navigation).toBeHidden();
  await expect(menu).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(navigation.getByRole('link', { name: /Minha sessão/ })).toHaveAttribute('aria-current', 'page');
  await navigation.getByRole('link', { name: /Avisos/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/avisos$/);
  await expect(navigation).toBeHidden();
  await expect(page.locator('#main-content')).toBeFocused();

  const quickAdd = page.getByRole('link', { name: 'Adicionar despesa' });
  await quickAdd.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/despesas$/);
  const description = page.getByTestId('new-expense-description');
  await expect(description).toBeFocused();
  await page.keyboard.type('Gás pelo celular');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('textbox', { name: 'Valor', exact: true })).toBeFocused();
  await page.keyboard.type('-5');
  await page.keyboard.press('Tab');
  await expect(page.getByText('Informe um valor positivo com até duas casas decimais.')).toBeVisible();
  await page.getByRole('textbox', { name: 'Valor', exact: true }).fill('89,90');
  await page.getByRole('textbox', { name: 'Vencimento', exact: true }).fill('2026-11-20');
  await page.getByRole('textbox', { name: 'Vencimento', exact: true }).press('Enter');
  await expect(page.getByRole('status').filter({ hasText: 'Despesa cadastrada com sucesso.' })).toBeVisible();
  expect(created).toEqual([expect.objectContaining({ description: 'Gás pelo celular', amount: '89.90', dueDate: '2026-11-20', status: 'PENDING' })]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('H09.2 attaches a photo on a phone after previewing it, with the gallery when the camera gives nothing', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // Counts any camera/microphone/permission request made by the page itself: H09.2 must not ask for anything up front.
  await page.addInitScript(() => {
    const calls: string[] = [];
    (window as unknown as { mediaCalls: string[] }).mediaCalls = calls;
    if (navigator.mediaDevices) {
      navigator.mediaDevices.getUserMedia = () => { calls.push('getUserMedia'); return Promise.reject(new Error('blocked')); };
    }
    if (navigator.permissions) {
      const query = navigator.permissions.query.bind(navigator.permissions);
      navigator.permissions.query = descriptor => { calls.push(`permissions:${descriptor.name}`); return query(descriptor); };
    }
  });
  const json = (body: unknown, status = 200) => ({ status, contentType: 'application/json', body: JSON.stringify(body) });
  const expense = { id: 'e1', origin: 'MANUAL', chargeConfirmed: true, description: 'Conta de luz', amount: '180.00',
    currency: 'BRL', status: 'PENDING', dueDate: '2026-12-10', paymentDate: null, paidAmount: null, paidByUserId: null,
    referenceDate: '2026-12-10', overdue: false, categoryName: null, categoryId: null, responsibleUserId: null,
    responsibleDisplayName: null, notes: null, createdByDisplayName: 'Diego', paidByDisplayName: null,
    createdAt: '2026-12-01T12:00:00Z', version: 1, paymentAudit: null, chargeConfirmation: null, history: [] };
  const attachments: unknown[] = [];
  const uploads: { key: string | undefined; body: string }[] = [];
  const otherWrites: string[] = [];
  page.on('request', request => {
    if (request.method() !== 'GET' && !request.url().endsWith('/api/v1/expenses/e1/attachments')) otherWrites.push(request.url());
  });
  await page.route('**/api/v1/identity/me', route => route.fulfill(json({ userId: 'actor', displayName: 'Diego',
    email: 'diego@example.com', spaceId: 's', spaceName: 'Minha casa', role: 'ADMINISTRATOR', currency: 'BRL',
    locale: 'pt-BR', timeZone: 'America/Sao_Paulo' })));
  await page.route('**/api/v1/identity/members', route => route.fulfill(json([{ userId: 'actor', displayName: 'Diego', currentUser: true }])));
  await page.route('**/api/v1/categories**', route => route.fulfill(json([])));
  await page.route('**/api/v1/auth/csrf', route => route.fulfill(json({ headerName: 'X-XSRF-TOKEN' })));
  await page.route('**/api/v1/expenses/filter-options', route => route.fulfill(json({ responsiblePeople: [], payerPeople: [] })));
  await page.route('**/api/v1/expenses?**', route => route.fulfill(json({ content: [expense], page: 0, size: 20,
    totalElements: 1, totalPages: 1, sort: 'REFERENCE_DATE', direction: 'ASC' })));
  await page.route('**/api/v1/expenses/e1', route => route.fulfill(json(expense)));
  await page.route('**/api/v1/expenses/e1/history**', route => route.fulfill(json({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0 })));
  await page.route('**/api/v1/expenses/e1/attachments', async route => {
    if (route.request().method() === 'GET') return route.fulfill(json(attachments));
    uploads.push({ key: route.request().headers()['idempotency-key'], body: route.request().postDataBuffer()?.toString('latin1') ?? '' });
    const item = { id: 'a1', name: 'foto-da-conta.jpg', mediaType: 'image/jpeg', size: 1234, uploadedByUserId: 'actor',
      uploadedByDisplayName: 'Diego', uploadedAt: '2026-12-02T10:00:00Z' };
    attachments.push(item);
    return route.fulfill(json(item, 201));
  });
  await page.route('**/api/v1/notifications/inbox**', route => route.fulfill(json({ items: [], page: 0, size: 20,
    totalItems: 0, totalPages: 0, unreadCount: 0, view: 'ACTIVE' })));

  await page.goto('/despesas?despesa=e1');
  await expect(page.getByText('Anexos de Conta de luz')).toBeVisible();
  const capture = page.getByTestId('image-capture');
  await expect(capture.getByRole('button', { name: 'Tirar foto' })).toBeVisible();
  await expect(capture.getByRole('button', { name: 'Escolher da galeria' })).toBeVisible();
  await expect(capture.getByTestId('image-capture-camera-input')).toHaveAttribute('capture', 'environment');

  // A large landscape photo made by the browser itself, so the preview decodes a real JPEG.
  const photo = Buffer.from(await page.evaluate(() => {
    const canvas = document.createElement('canvas'); canvas.width = 2400; canvas.height = 1600;
    const context = canvas.getContext('2d')!; context.fillStyle = '#2a6'; context.fillRect(0, 0, 2400, 1600);
    context.fillStyle = '#fff'; context.font = '200px sans-serif'; context.fillText('R$ 180,00', 300, 900);
    return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
  }), 'base64');

  // Camera refused or closed without a photo: nothing is selected and the gallery still works.
  const cameraChooser = page.waitForEvent('filechooser');
  await capture.getByRole('button', { name: 'Tirar foto' }).click();
  await (await cameraChooser).setFiles([]);
  await expect(capture.getByTestId('image-capture-preview')).toHaveCount(0);

  // A file that is not a JPEG/PNG is refused before any upload.
  const wrongChooser = page.waitForEvent('filechooser');
  await capture.getByRole('button', { name: 'Escolher da galeria' }).click();
  await (await wrongChooser).setFiles({ name: 'foto.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('RIFF....WEBPVP8 ') });
  await expect(capture.getByTestId('image-capture-error')).toContainText('Somente imagens JPG ou PNG');

  const galleryChooser = page.waitForEvent('filechooser');
  await capture.getByRole('button', { name: 'Escolher da galeria' }).click();
  await (await galleryChooser).setFiles({ name: 'foto-da-conta.jpg', mimeType: 'image/jpeg', buffer: photo });
  const preview = capture.getByTestId('image-capture-preview');
  await expect(preview.getByRole('img', { name: 'Prévia de foto-da-conta.jpg' })).toBeVisible();
  await expect(capture.getByTestId('image-capture-error')).toHaveCount(0);
  expect(await preview.getByRole('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(2400);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  expect(uploads).toEqual([]);

  await capture.getByRole('button', { name: 'Anexar imagem' }).click();
  await expect(page.getByText('foto-da-conta.jpg · 1234 bytes')).toBeVisible();
  await expect(preview).toHaveCount(0);
  expect(uploads).toHaveLength(1);
  expect(uploads[0].key).toMatch(/^[0-9a-f-]{36}$/);
  expect(uploads[0].body).toContain('filename="foto-da-conta.jpg"');
  expect(uploads[0].body).toContain('Content-Type: image/jpeg');
  expect(otherWrites).toEqual([]);
  expect(await page.evaluate(() => (window as unknown as { mediaCalls: string[] }).mediaCalls)).toEqual([]);
});
