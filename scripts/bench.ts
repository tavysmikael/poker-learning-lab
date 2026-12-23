import { bestHand, shuffle } from '../src/cards.ts';

let seed = 84239;
const random = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const batch = Array.from({ length: 5000 }, () => shuffle(random).slice(0, 7));
batch.slice(0, 1000).forEach(bestHand);
const samples: number[] = [];
let checksum = 0;
for (let sample = 0; sample < 9; sample++) {
  const start = performance.now();
  let total = 0;
  for (const cards of batch) total += bestHand(cards).category;
  samples.push(performance.now() - start);
  checksum = total;
}
samples.sort((a, b) => a - b);
console.log(JSON.stringify({ hands: batch.length, checksum, medianMs: samples[4], samplesMs: samples, runtime: process.version }));
