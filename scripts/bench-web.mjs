import { chromium } from '@playwright/test';

const browser = await chromium.launch();
const opening = [];
const action = [];
const url = process.env.POKER_BENCH_URL ?? 'http://localhost:4173';
const median = values => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
try {
  for (let sample = 0; sample < 11; sample++) {
    const page = await browser.newPage({ viewport: { width: 1380, height: 960 }, reducedMotion: 'reduce' });
    await page.goto(url + '/jogar');
    const call = page.getByRole('button', { name: 'Pagar 1' });
    await call.waitFor();
    await page.waitForFunction(() => performance.getEntriesByName('poker:mesa-pronta').length > 0);
    await call.click();
    await page.getByText('Flop · Sua vez').waitFor();
    await page.waitForFunction(() => performance.getEntriesByName('poker:acao-ate-quadro').length > 0);
    const times = await page.evaluate(() => ({
      opening: performance.getEntriesByName('poker:mesa-pronta')[0].startTime,
      action: performance.getEntriesByName('poker:acao-ate-quadro')[0].duration,
    }));
    if (sample) {
      opening.push(times.opening);
      action.push(times.action);
    }
    await page.close();
  }
  console.log(JSON.stringify({ browser: browser.version(), samples: opening.length, openingMs: median(opening), actionMs: median(action) }));
} finally {
  await browser.close();
}
