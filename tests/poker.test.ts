import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bestHand, cards, cardText, compare, deck, shuffle } from '../src/cards.ts';
import { guide } from '../src/guide.ts';
import { act, advanceBot, deal, guided, legal, type Table } from '../src/poker.ts';

test('exemplos do guia: cinco e sete cartas no ranking crescente', () => {
  assert.equal(guide.length, 10);
  guide.forEach(([, , extra, example], index) => {
    const five = cards(example);
    const available = [...five, ...cards(extra)];
    assert.equal(new Set(available.map(cardText)).size, 7);
    assert.equal(bestHand(five).category, index);
    assert.equal(bestHand(available).category, index);
    if (index) assert.ok(compare(bestHand(five), bestHand(cards(guide[index - 1][3]))) > 0);
  });
});

test('ás baixo, kicker, naipes irrelevantes e zero/uma/duas próprias', () => {
  assert.equal(bestHand(cards('Ah 2d 3c 4s 5h')).tiebreak[0], 5);
  assert.ok(compare(bestHand(cards('2h 3d 4c 5s 6h')), bestHand(cards('Ah 2d 3c 4s 5h'))) > 0);
  assert.ok(compare(bestHand(cards('Kh Kd Ac 9s 5h')), bestHand(cards('Ks Kc Qd 9c 5s'))) > 0);
  assert.equal(compare(bestHand(cards('Ah Jh 9h 6h 3h')), bestHand(cards('As Js 9s 6s 3s'))), 0);
  for (const [raw, expected] of [
    ['2s 2d Ah Kh Qh Jh Th', 0], ['Ah 2d Kh Qh Jh Th 4s', 1], ['Ah Kh Qh Jh Th 4s 2d', 2],
  ] as const) {
    const all = cards(raw);
    assert.equal(bestHand(all).five.filter(card => all.slice(0, 2).includes(card)).length, expected);
  }
});

test('pré-flop com ação do botão primeiro e pós-flop com big blind primeiro', () => {
  for (const button of [0, 1] as const) {
    let table = deal(button, [40, 40]);
    assert.equal(table.turn, button);
    assert.throws(() => act(table, { kind: 'check' }));
    table = act(table, { kind: 'call' });
    assert.notEqual(table.turn, button);
    assert.equal(table.street, 'Pré-flop');
    table = act(table, { kind: 'check' });
    assert.equal(table.street, 'Flop');
    assert.notEqual(table.turn, button);
    assert.equal(table.board.length, 3);
  }
});

test('aumento mínimo, aposta mínima, limites e ausência de alteração por comando inválido', () => {
  const start = guided();
  const before = JSON.stringify(start);
  for (const to of [3, 41, 4.5, NaN]) assert.throws(() => act(start, { kind: 'raise', to }));
  assert.equal(JSON.stringify(start), before);
  let table = act(start, { kind: 'raise', to: 7 });
  assert.equal(legal(table).raise?.min, 12);
  table = act(table, { kind: 'call' });
  assert.equal(legal(table).raise?.min, 2);
  assert.throws(() => act(table, { kind: 'raise', to: 1 }));
  assert.throws(() => act(table, { kind: 'call' }));
});

test('seleciona a trinca mais alta no full house e ordena as cartas do flush', () => {
  const fullHouse = bestHand(cards('8h 8d 8c 6s 6h 6d As'));
  assert.equal(fullHouse.category, 6);
  assert.deepEqual(fullHouse.tiebreak, [8, 6]);
  const flushA = bestHand(cards('Ah Jh 9h 6h 3h 2h As'));
  const flushB = bestHand(cards('As Js 9s 6s 2s 3h 4d'));
  assert.deepEqual(flushA.tiebreak, [14, 11, 9, 6, 3]);
  assert.ok(compare(flushA, flushB) > 0);
});

test('all-in curto e devolução das fichas não cobertas', () => {
  const raised = act(deal(0, [40, 5]), { kind: 'raise', to: 12 });
  const result = act(raised, { kind: 'call' });
  assert.equal(result.result?.amount, 10);
  assert.equal(result.board.length, 5);
  assert.ok(result.log.includes('Você: devolução de 7'));
  assertConserved(result, 45);
  const shortRaise = act(deal(0, [3, 40]), { kind: 'raise', to: 3 });
  assert.equal(legal(shortRaise).raise, undefined);
  assert.equal(act(shortRaise, { kind: 'call' }).result?.amount, 6);
  const blind = act(deal(0, [40, 2]), { kind: 'call' });
  assert.equal(blind.result?.amount, 4);
  assert.equal(deal(0, [1, 40]).result?.amount, 2);
  assert.equal(deal(0, [40, 1]).result?.amount, 2);
});

test('desistência encerra a mão e não revela cartas; fichas não cobertas retornam', () => {
  const result = act(act(guided(), { kind: 'raise', to: 12 }), { kind: 'fold' });
  assert.equal(result.result?.winner, 0);
  assert.equal(result.result?.amount, 4);
  assert.equal(result.result?.hands, undefined);
  assert.deepEqual(result.stacks, [42, 38]);
  assert.throws(() => act(result, { kind: 'check' }));
});

test('pote dividido quando as comunitárias formam a melhor mão dos dois', () => {
  const shoe = cards('2c 3d 9d 9s 2s Th Jh Qh Ac Kh 4c Ah');
  const result = act(act(deal(0, [8, 40], shoe), { kind: 'raise', to: 8 }), { kind: 'call' });
  assert.equal(result.result?.winner, null);
  assert.equal(result.result?.amount, 16);
  assert.deepEqual(result.stacks, [8, 40]);
  assert.ok(result.result?.hands?.every(hand => hand.five.every(card => result.board.includes(card))));
});

test('mão guiada permite pagar e passar até o showdown', () => {
  let table = advanceBot(act(guided(), { kind: 'call' }), true);
  assert.equal(table.street, 'Flop');
  for (let index = 0; index < 3; index++) table = advanceBot(act(table, { kind: 'check' }), true);
  assert.equal(table.result?.winner, 1);
  assert.deepEqual(table.stacks, [38, 42]);
});

function assertConserved(table: Table, total: number) {
  assert.equal(table.stacks[0] + table.stacks[1] + table.pot + table.bets[0] + table.bets[1], total);
  assert.ok([...table.stacks, ...table.bets, table.pot].every(value => value >= 0));
}

test('baralho único e conservação em 300 mãos determinísticas com stacks assimétricos', () => {
  let seed = 54265;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  assert.deepEqual(shuffle(random).map(cardText).sort(), deck().map(cardText).sort());
  for (let index = 0; index < 300; index++) {
    const first = 1 + Math.floor(random() * 40);
    const second = 1 + Math.floor(random() * 40);
    let table = deal(index % 2 === 0 ? 0 : 1, [first, second], shuffle(random));
    for (let step = 0; !table.result; step++) {
      assert.ok(step < 80, 'a mão precisa terminar');
      assertConserved(table, first + second);
      const choices = legal(table);
      const roll = random();
      table = act(table, choices.raise && roll < 0.4
        ? { kind: 'raise', to: roll < 0.15 ? choices.raise.max : choices.raise.min }
        : choices.fold && roll < 0.55 ? { kind: 'fold' }
        : choices.check ? { kind: 'check' } : { kind: 'call' });
    }
    assertConserved(table, first + second);
  }
});
