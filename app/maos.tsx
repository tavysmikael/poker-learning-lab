import { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { bestHand, cards, compare } from '../src/cards';
import { guide } from '../src/guide';
import { useProgress } from '../src/state';
import { Button, CardRow, Copy, Heading, Page, Panel, Title, styles } from '../src/ui';

const entries = guide.map(([name, english, extra, example, rule, tie]) => {
  const five = cards(example);
  const seven = [...five, ...cards(extra)];
  return { name, english, rule, tie, five, seven, best: bestHand(seven) };
});

const board = cards('Th Jh Qh Kh Ah');
const yourTie = bestHand([...board, ...cards('2c 3d')]);
const botTie = bestHand([...board, ...cards('9d 9s')]);
const kickerA = cards('Kh Kd Ac 9s 5h');
const kickerB = cards('Ks Kc Qd 9c 5s');

export default function GuideScreen() {
  const [open, setOpen] = useState<number | null>(null);
  const [answer, setAnswer] = useState<number | null>(null);
  const router = useRouter();
  const difference = compare(entries[1].best, entries[2].best);
  const { complete } = useProgress();
  function choose(category: number) {
    setAnswer(category);
    if (category === (difference < 0 ? 2 : 1)) complete('desafio-ranking');
  }
  return <Page>
    <Title>Mãos</Title>
    <Copy>Da mais fraca à mais forte. Escolha uma combinação para ver quais cinco cartas contam.</Copy>
    <View style={styles.row}>
      <Button label="Ir para a mesa" onPress={() => router.navigate('/jogar')} />
    </View>
    <Panel>
      <Heading>Compare as mãos</Heading>
      <Copy>Qual vence: um par ou dois pares?</Copy>
      <CardRow cards={entries[1].five} />
      <CardRow cards={entries[2].five} />
      <View style={styles.row}>
        <Button label="Um par vence" onPress={() => choose(1)} selected={answer === 1} />
        <Button label="Dois pares vencem" onPress={() => choose(2)} selected={answer === 2} />
      </View>
      {answer !== null && <Copy live>{answer === (difference < 0 ? 2 : 1)
        ? 'Correto! Dois pares vencem um par.'
        : 'Compare a categoria primeiro: dois pares vencem um par, mesmo que o par isolado seja alto.'}</Copy>}
    </Panel>
    {entries.map((entry, index) => <Panel key={entry.name}>
      <Heading>{index + 1}. {entry.name}</Heading>
      {entry.name !== entry.english && <Copy>{entry.english}</Copy>}
      <CardRow cards={entry.five} />
      <Copy>{entry.rule}</Copy><Copy>Desempate: {entry.tie}</Copy>
      <Button label={open === index ? 'Fechar exemplo de ' + entry.name : 'Explorar ' + entry.name}
        onPress={() => setOpen(open === index ? null : index)} />
      {open === index && <><CardRow cards={entry.seven} best={entry.best.five} />
        <Copy>As cinco cartas com borda verde formam a melhor mão.</Copy></>}
    </Panel>)}
    <Panel>
      <Heading>Kicker: a carta que desempata</Heading>
      <CardRow cards={kickerA} /><CardRow cards={kickerB} />
      <Copy>Os dois têm um par de reis. O ás do primeiro jogador vence a dama do segundo.</Copy>
    </Panel>
    <Panel>
      <Heading>Quando a mesa joga</Heading>
      <CardRow cards={board} best={yourTie.five} />
      <Copy>Com este royal flush comunitário, as cartas próprias não melhoram a mão de ninguém.
        {compare(yourTie, botTie) === 0 ? ' Um pote de 20 fichas é dividido: 10 para cada jogador.' : ''}
        {' '}Os naipes nunca definem o vencedor de um empate.</Copy>
    </Panel>
  </Page>;
}
