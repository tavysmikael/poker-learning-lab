import { bestHand, cards, compare, shuffle, type Card, type Hand } from './cards.ts';

type Seat = 0 | 1;
type Pair<T> = [T, T];
type Street = 'Pré-flop' | 'Flop' | 'Turn' | 'River';
export type Action = { kind: 'fold' | 'check' | 'call' } | { kind: 'raise'; to: number };
const other = (seat: Seat): Seat => seat === 0 ? 1 : 0;
const streets: Street[] = ['Pré-flop', 'Flop', 'Turn', 'River'];
export const labels = ['Você', 'Bot'] as const;
const bigBlind = 2;

export interface Table {
  button: Seat;
  turn: Seat;
  street: Street;
  stacks: Pair<number>;
  bets: Pair<number>;
  pot: number;
  lastRaise: number;
  acted: Pair<boolean>;
  board: Card[];
  holes: Pair<Card[]>;
  shoe: Card[];
  log: string[];
  result?: { winner: Seat | null; amount: number; hands?: Pair<Hand> };
}

export function deal(button: Seat, stacks: Pair<number>, shoe = shuffle()): Table {
  if (stacks.some(stack => !Number.isSafeInteger(stack) || stack < 1)) throw new Error('Stacks inválidos');
  const remaining: Pair<number> = [...stacks];
  const bets: Pair<number> = [0, 0];
  bets[button] = 1;
  bets[other(button)] = Math.min(bigBlind, remaining[other(button)]);
  remaining[0] -= bets[0];
  remaining[1] -= bets[1];
  const holes: Pair<Card[]> = [[], []];
  const bb = other(button);
  holes[bb] = [shoe[0], shoe[2]];
  holes[button] = [shoe[1], shoe[3]];
  const table: Table = {
    button, turn: button, stacks: remaining, bets, holes, shoe: shoe.slice(4),
    board: [], street: 'Pré-flop', pot: 0, lastRaise: bigBlind, acted: [false, false],
    log: [labels[button] + ': small blind ' + bets[button], labels[bb] + ': big blind ' + bets[bb]],
  };
  // An all-in blind cannot act. Only leave a decision if the other seat owes chips.
  if (!remaining[button] || (!remaining[bb] && bets[button] >= bets[bb])) closeStreet(table);
  return table;
}

export function guided(): Table {
  return deal(0, [40, 40], cards('As Kh Ad Kd 2c 9s 6h 3d Jc 9d 5s 2h'));
}

export function legal(table: Table) {
  const seat = table.turn;
  const opponent = other(seat);
  const highest = Math.max(...table.bets);
  const owed = highest - table.bets[seat];
  const maxTo = table.bets[seat] + table.stacks[seat];
  const minTo = highest + table.lastRaise;
  const canRaise = !table.result && table.stacks[opponent] > 0 && maxTo > highest;
  return {
    check: !table.result && owed === 0,
    call: table.result ? 0 : Math.min(owed, table.stacks[seat]),
    fold: !table.result && owed > 0,
    raise: canRaise ? { min: Math.min(minTo, maxTo), max: maxTo, opening: highest === 0 } : undefined,
  };
}

function finish(table: Table, winner: Seat | null, hands?: Pair<Hand>) {
  const amount = table.pot;
  if (winner === null) {
    const share = Math.floor(amount / 2);
    table.stacks[0] += share;
    table.stacks[1] += share;
    table.stacks[other(table.button)] += amount % 2;
  } else {
    table.stacks[winner] += amount;
  }
  table.pot = 0;
  table.result = { winner, amount, hands };
}

function closeStreet(table: Table) {
  const matched = Math.min(...table.bets);
  for (const seat of [0, 1] as const) {
    const refund = table.bets[seat] - matched;
    if (refund) {
      table.stacks[seat] += refund;
      table.log.push(labels[seat] + ': devolução de ' + refund);
    }
  }
  table.pot += matched * 2;
  table.bets = [0, 0];
  while (table.street !== 'River') {
    const count = table.street === 'Pré-flop' ? 3 : 1;
    table.board = [...table.board, ...table.shoe.slice(1, count + 1)];
    table.shoe = table.shoe.slice(count + 1);
    table.street = streets[streets.indexOf(table.street) + 1];
    table.log.push(table.street);
    if (table.stacks.every(stack => stack > 0)) {
      table.turn = other(table.button);
      table.acted = [false, false];
      table.lastRaise = bigBlind;
      // A refund can leave an all-in bettor with chips, but the other seat stays all-in.
      return;
    }
  }
  const hands: Pair<Hand> = [bestHand([...table.holes[0], ...table.board]), bestHand([...table.holes[1], ...table.board])];
  const difference = compare(...hands);
  finish(table, difference === 0 ? null : difference > 0 ? 0 : 1, hands);
}

export function act(current: Table, action: Action): Table {
  if (current.result) throw new Error('Mão encerrada');
  const allowed = legal(current);
  const table: Table = {
    ...current, stacks: [...current.stacks], bets: [...current.bets],
    acted: [...current.acted], log: [...current.log],
  };
  const seat = table.turn;
  const opponent = other(seat);
  const highest = Math.max(...table.bets);
  const previous = table.bets[seat];
  let paid = 0;
  switch (action.kind) {
    case 'fold': {
      if (!allowed.fold) throw new Error('Desistência indisponível');
      table.log.push(labels[seat] + ': desistiu');
      const unmatched = table.bets[opponent] - table.bets[seat];
      table.stacks[opponent] += unmatched;
      if (unmatched) table.log.push(labels[opponent] + ': devolução de ' + unmatched);
      table.pot += table.bets[seat] * 2;
      table.bets = [0, 0];
      finish(table, opponent);
      return table;
    }
    case 'check':
      if (!allowed.check) throw new Error('Passe indisponível');
      break;
    case 'call':
      if (!allowed.call) throw new Error('Pagamento indisponível');
      paid = allowed.call;
      break;
    case 'raise':
      if (!allowed.raise || !Number.isSafeInteger(action.to) || action.to < allowed.raise.min || action.to > allowed.raise.max) {
        throw new Error('Valor de aposta ou aumento inválido');
      }
      paid = action.to - previous;
      table.lastRaise = Math.max(table.lastRaise, action.to - highest);
      table.acted[opponent] = false;
      break;
    default:
      throw new Error('Ação desconhecida');
  }
  table.stacks[seat] -= paid;
  table.bets[seat] += paid;
  table.acted[seat] = true;
  const description = action.kind === 'check' ? 'passou' : action.kind === 'call' ? 'pagou ' + paid
    : (highest ? 'aumentou para ' : 'apostou ') + table.bets[seat];
  table.log.push(labels[seat] + ': ' + description + (table.stacks[seat] === 0 ? ' (all-in)' : ''));
  if ((table.bets[seat] === table.bets[opponent] && (table.acted[opponent] || table.stacks[opponent] === 0)) ||
      (action.kind === 'call' && table.stacks[seat] === 0) ||
      (action.kind === 'check' && table.stacks[seat] === 0)) {
    closeStreet(table);
  } else {
    table.turn = opponent;
  }
  return table;
}

export function botAction(hole: readonly Card[], board: readonly Card[], choices: ReturnType<typeof legal>, passive: boolean): Action {
  const strong = board.length ? bestHand([...hole, ...board]).category >= 2 : hole[0].rank === hole[1].rank;
  if (!passive && choices.raise?.opening && strong) return { kind: 'raise', to: choices.raise.min };
  if (choices.check) return { kind: 'check' };
  if (!passive && choices.call > 4 && !strong) return { kind: 'fold' };
  return { kind: 'call' };
}

export function advanceBot(table: Table, passive: boolean): Table {
  while (!table.result && table.turn === 1) {
    table = act(table, botAction(table.holes[1], table.board, legal(table), passive));
  }
  return table;
}
