import { expect, test } from '@playwright/test';

test('guia, lição persistente e mão guiada com retorno à mesa', async ({ page }) => {
  await page.goto('/maos');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  const headings = page.getByRole('heading', { name: /^\d+\. / });
  await expect(headings).toHaveText([
    '1. Carta alta', '2. Um par', '3. Dois pares', '4. Trinca', '5. Sequência', '6. Flush',
    '7. Full house', '8. Quadra', '9. Straight flush', '10. Royal flush',
  ]);
  await page.getByRole('button', { name: 'Dois pares vencem' }).click();
  await expect(page.getByText('Correto! Dois pares vencem um par.')).toBeVisible();
  if (process.env.POKER_CAPTURE_DIR) await page.screenshot({ path: process.env.POKER_CAPTURE_DIR + '/maos.png' });
  await page.getByRole('button', { name: 'Ir para a mesa' }).click();
  if (process.env.POKER_CAPTURE_DIR) {
    await expect(page.getByRole('heading', { name: 'Mesa guiada', exact: true })).toBeVisible();
    await page.screenshot({ path: process.env.POKER_CAPTURE_DIR + '/mesa.png' });
  }
  await page.getByRole('button', { name: 'Pagar 1' }).click();
  await expect(page.getByText('Flop · Sua vez')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Você · 38 fichas' })).toBeVisible();
  await page.getByRole('button', { name: 'Abrir guia de mãos' }).click();
  await page.getByRole('button', { name: 'Explorar Sequência', exact: true }).click();
  await expect(page.getByText('As cinco cartas com borda verde formam a melhor mão.')).toBeVisible();
  await page.getByRole('button', { name: 'Ir para a mesa' }).click();
  await expect(page.getByText('Flop · Sua vez')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Você · 38 fichas' })).toBeVisible();
  for (const street of ['Turn', 'River']) {
    await page.getByRole('button', { name: 'Passar', exact: true }).click();
    await expect(page.getByText(street + ' · Sua vez')).toBeVisible();
  }
  await page.getByRole('button', { name: 'Passar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Showdown' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Você: Dois pares' })).toBeVisible();
  await expect(page.getByText('O bot venceu · 4 fichas no pote')).toBeVisible();
  await expect(page.getByText(/Na sua vez, você conhecia suas cartas/)).toBeVisible();
  if (process.env.POKER_CAPTURE_DIR) {
    await page.getByRole('heading', { name: 'Showdown' }).scrollIntoViewIfNeeded();
    await page.screenshot({ path: process.env.POKER_CAPTURE_DIR + '/showdown.png' });
  }
  await page.getByRole('link', { name: 'Aprender', exact: true }).click();
  await expect(page.getByText('0 de 8 lições concluídas')).toBeVisible();
  await page.getByRole('button', { name: 'Ambos os jogadores' }).click();
  await expect(page.getByText('1 de 8 lições concluídas')).toBeVisible();
  await page.reload();
  await expect(page.getByText('1 de 8 lições concluídas')).toBeVisible();
  await expect(page.getByText('1 de 4 desafios resolvidos')).toBeVisible();
  await page.getByRole('button', { name: 'Primeira mão' }).click();
  await expect(page.getByText('Correto! O ás desempata contra a dama.')).toBeVisible();
  await expect(page.getByText('2 de 4 desafios resolvidos')).toBeVisible();
});

test('layout estreito permite jogar e consultar o guia pelo teclado', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/jogar');
  const pay = page.getByRole('button', { name: 'Pagar 1' });
  await expect(pay).toBeInViewport();
  await expect(page.getByRole('link', { name: 'Mãos', exact: true })).toBeInViewport();
  if (process.env.POKER_CAPTURE_DIR) await page.screenshot({ path: process.env.POKER_CAPTURE_DIR + '/mesa-mobile.png' });
  await pay.focus();
  await expect(pay).toBeFocused();
  await expect(pay).toHaveCSS('outline-width', '2px');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Flop · Sua vez')).toBeVisible();

  const guide = page.getByRole('button', { name: 'Abrir guia de mãos' });
  await guide.focus();
  await page.keyboard.press('Space');
  const back = page.getByRole('button', { name: 'Ir para a mesa' });
  await back.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Flop · Sua vez')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Passar' })).toBeVisible();
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  await menu.focus();
  await page.keyboard.press('Enter');
  const profile = page.getByRole('link', { name: 'Perfil e histórico' });
  await profile.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Entrar no perfil local' })).toBeVisible();
});

test('perfil local mantém histórico após reiniciar e separa jogadores', async ({ page }) => {
  await page.goto('/perfil');
  const enter = async (name: string) => {
    await page.getByRole('textbox', { name: 'Nome do perfil' }).fill(name);
    await page.getByRole('button', { name: 'Entrar', exact: true }).click();
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  };
  await enter('Aluno');
  await page.getByRole('link', { name: 'Jogar', exact: true }).click();
  await page.getByRole('button', { name: 'Pagar 1' }).click();
  for (let street = 0; street < 3; street++) {
    await page.getByRole('button', { name: 'Passar', exact: true }).click();
  }
  await page.getByRole('link', { name: 'Perfil', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Derrota · 4 fichas' })).toBeVisible();
  await expect(page).toHaveURL(/\/perfil$/);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Derrota · 4 fichas' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Ver ações da mão 1' }).click();
  await expect(page.getByText('Você: pagou 1', { exact: true })).toBeVisible();
  if (process.env.POKER_CAPTURE_DIR) await page.screenshot({ path: process.env.POKER_CAPTURE_DIR + '/historico.png' });
  await page.getByRole('button', { name: 'Sair do perfil' }).click();
  await enter('Outra pessoa');
  await expect(page.getByText('Nenhuma mão salva neste perfil.')).toBeVisible();
  await page.getByRole('button', { name: 'Sair do perfil' }).click();
  await enter('Aluno');
  await expect(page.getByRole('heading', { name: 'Derrota · 4 fichas' })).toHaveCount(1);
});

test('mesa explica a rodada e só aposta após confirmar um valor válido', async ({ page }) => {
  await page.goto('/jogar');
  await expect(page.getByText('Falta 1 ficha. Pague para continuar ou desista.')).toBeVisible();
  await page.getByRole('button', { name: 'Aumentar', exact: true }).click();
  const amount = page.getByRole('textbox', { name: 'Valor total da aposta nesta rodada' });
  await amount.fill('3');
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await expect(page.getByText(/Valor inválido/)).toBeVisible();
  await expect(page.getByText('Pré-flop · Sua vez')).toBeVisible();
  await page.getByRole('button', { name: 'All-in' }).click();
  await expect(amount).toHaveValue('40');
  await expect(page.getByText('Pré-flop · Sua vez')).toBeVisible();
  await page.getByRole('button', { name: 'Mínimo' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await expect(page.getByText('Flop · Sua vez')).toBeVisible();
  await expect(page.getByText('Você pode passar sem gastar fichas.')).toBeVisible();
});
