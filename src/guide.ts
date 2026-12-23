export const guide = [
  ['Carta alta', 'High card', '2d 4c', 'Ah Kd 9c 6s 3h', 'Sem outra combinação.', 'Compare as cinco cartas da maior à menor.'],
  ['Um par', 'One pair', '2d 4c', 'Ah Ad 9c 6s 3h', 'Duas cartas do mesmo valor.', 'Compare o par e, depois, os três kickers em ordem.'],
  ['Dois pares', 'Two pair', '2d 4c', 'Ah Ad 9c 9s 3h', 'Dois pares de valores diferentes.', 'Compare o par maior, o menor e o kicker.'],
  ['Trinca', 'Three of a kind', '2d 4c', '8h 8d 8c 6s 3h', 'Três cartas do mesmo valor.', 'Compare a trinca e depois os dois kickers.'],
  ['Sequência', 'Straight', 'Kd 9c', 'Ah 2d 3c 4s 5h', 'Cinco valores consecutivos. Em A–2–3–4–5, o ás vale como carta baixa.', 'A carta do topo vence. Na sequência com ás baixo, o topo é o cinco.'],
  ['Flush', 'Flush', '2d 4c', 'Ah Jh 9h 6h 3h', 'Cinco cartas do mesmo naipe, sem formar sequência.', 'Compare as cartas em ordem decrescente. O naipe não desempata.'],
  ['Full house', 'Full house', '2d 4c', '8h 8d 8c 6s 6h', 'Uma trinca mais um par.', 'Compare primeiro a trinca e depois o par.'],
  ['Quadra', 'Four of a kind', '2d 4c', '8h 8d 8c 8s Kh', 'Quatro cartas do mesmo valor.', 'Compare a quadra e depois o kicker.'],
  ['Straight flush', 'Straight flush', '2d 4c', '4h 5h 6h 7h 8h', 'Cinco cartas consecutivas do mesmo naipe.', 'Compare a carta do topo.'],
  ['Royal flush', 'Royal flush', '2d 4c', 'Th Jh Qh Kh Ah', 'O straight flush mais alto: 10 a ás, do mesmo naipe.', 'Dois royal flushes empatam.'],
] as const;
