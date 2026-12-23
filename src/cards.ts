export const suits = ['♠', '♥', '♦', '♣'] as const;
export type Suit = typeof suits[number];
export type Card = Readonly<{ rank: number; suit: Suit }>;
export const ranks = '23456789TJQKA';
export const deck = (): Card[] => suits.flatMap(suit =>
  Array.from(ranks, (_, index) => ({ rank: index + 2, suit })));
export function cards(codes: string): Card[] {
  return codes.split(' ').map(code => {
    const rank = ranks.indexOf(code[0]) + 2;
    const suit = suits['shdc'.indexOf(code[1])];
    if (rank < 2 || !suit || code.length !== 2) throw new Error('Carta inválida: ' + code);
    return { rank, suit };
  });
}
export const cardText = (card: Card) => (card.rank === 10 ? '10' : ranks[card.rank - 2]) + card.suit;
export function shuffle(random = Math.random): Card[] {
  const result = deck();
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

type Score = Readonly<{ category: number; tiebreak: number[] }>;
export type Hand = Score & Readonly<{ five: Card[] }>;

function score(five: Card[], counts: Uint8Array): Score {
  counts.fill(0);
  let flush = true;
  for (const card of five) {
    counts[card.rank]++;
    if (card.suit !== five[0].suit) flush = false;
  }
  const singles: number[] = [];
  const pairs: number[] = [];
  let triple = 0;
  let quad = 0;
  for (let rank = 14; rank >= 2; rank--) {
    switch (counts[rank]) {
      case 1: singles.push(rank); break;
      case 2: pairs.push(rank); break;
      case 3: triple = rank; break;
      case 4: quad = rank; break;
    }
  }
  let straight = 0;
  if (singles.length === 5) {
    if (singles[0] - singles[4] === 4) straight = singles[0];
    else if (singles[0] === 14 && singles[1] === 5) straight = 5;
  }
  if (flush && straight) return { category: straight === 14 ? 9 : 8, tiebreak: [straight] };
  if (quad) return { category: 7, tiebreak: [quad, ...singles] };
  if (triple && pairs.length) return { category: 6, tiebreak: [triple, pairs[0]] };
  if (flush) return { category: 5, tiebreak: singles };
  if (straight) return { category: 4, tiebreak: [straight] };
  if (triple) return { category: 3, tiebreak: [triple, ...singles] };
  if (pairs.length) return { category: pairs.length, tiebreak: [...pairs, ...singles] };
  return { category: 0, tiebreak: singles };
}
export function compare(a: Score, b: Score): number {
  if (a.category !== b.category) return a.category - b.category;
  for (let index = 0; index < a.tiebreak.length; index++) {
    const difference = a.tiebreak[index] - b.tiebreak[index];
    if (difference) return difference;
  }
  return 0;
}
export function bestHand(available: readonly Card[]): Hand {
  if (available.length < 5 || available.length > 7) throw new Error('Use de cinco a sete cartas');
  const five: Card[] = [];
  const counts = new Uint8Array(15);
  let best: Hand | undefined;
  function visit(start: number) {
    if (five.length === 5) {
      const candidate = score(five, counts);
      if (!best || compare(candidate, best) > 0) best = { ...candidate, five: [...five] };
      return;
    }
    for (let index = start; index <= available.length - (5 - five.length); index++) {
      five.push(available[index]);
      visit(index + 1);
      five.pop();
    }
  }
  visit(0);
  return best!;
}
