import { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { bestHand, cards, compare } from '../src/cards';
import { lessons } from '../src/lessons';
import { useProgress } from '../src/state';
import { Button, CardRow, Copy, Heading, Page, Panel, styles, Title } from '../src/ui';

const seven = cards('Ah 2d 3c 4s 5h Kd 9c');
const best = bestHand(seven);
const tieA = bestHand(cards('Kh Kd Ac 9s 5h'));
const tieB = bestHand(cards('Ks Kc Qd 9c 5s'));

function ActionChallenge() {
  const [answer, setAnswer] = useState<number | null>(null);
  const { complete } = useProgress();
  const exercise = lessons[7];
  return <Panel>
    <Heading>Desafio: ações válidas</Heading>
    <Copy>{exercise.question}</Copy>
    {exercise.options.map((option, index) => <Button label={option} key={option}
      selected={answer === index} onPress={() => {
        setAnswer(index);
        if (index === exercise.answer) complete('desafio-acoes');
      }} />)}
    {answer !== null && <Copy live>{answer === exercise.answer ? 'Correto! ' : 'Ainda não. '}{exercise.feedback}</Copy>}
  </Panel>;
}

function BestFive() {
  const [selected, setSelected] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const { complete } = useProgress();
  const correct = selected.length === 5 && selected.every(index => best.five.includes(seven[index]));
  return <Panel>
    <Heading>Desafio: escolha as melhores cinco</Heading>
    <Copy>Selecione cinco cartas. O ás pode ser baixo ou alto.</Copy>
    <View style={styles.row}>{seven.map((card, index) => <Button key={index}
      label={String('23456789TJQKA'[card.rank - 2]) + card.suit}
      selected={selected.includes(index)} onPress={() => {
        setChecked(false);
        setSelected(previous => previous.includes(index) ? previous.filter(value => value !== index)
          : previous.length < 5 ? [...previous, index] : previous);
      }} />)}</View>
    <Button label="Conferir cinco cartas" onPress={() => {
      setChecked(true);
      if (correct) complete('desafio-cinco');
    }} />
    {checked && <Copy live>{correct ? 'Correto! A–2–3–4–5 é uma sequência até o cinco.'
      : selected.length !== 5 ? 'Selecione exatamente cinco cartas.' : 'Procure cinco valores consecutivos começando no ás baixo.'}</Copy>}
  </Panel>;
}

export default function Learn() {
  const { completed, complete, ready, storageError } = useProgress();
  const [active, setActive] = useState(0);
  const [answer, setAnswer] = useState<number | null>(null);
  const [tieAnswer, setTieAnswer] = useState<number | null>(null);
  const lesson = lessons[active];
  const count = lessons.filter(item => completed.includes(item.id)).length;
  const challengeCount = completed.filter(id => id.startsWith('desafio-')).length;
  const router = useRouter();
  return <Page>
    <Title>Aprender</Title>
    <Copy>Aprenda a ler a mesa antes de decidir o que fazer. Jogue com fichas fictícias, sem conta.</Copy>
    <Panel>
      <Heading>Trilha de Texas Hold’em</Heading>
      <Copy live>{ready ? count + ' de ' + lessons.length + ' lições concluídas' : 'Carregando progresso…'}</Copy>
      {ready && <Copy>{challengeCount} de 4 desafios resolvidos</Copy>}
      {storageError && <Copy live>Não foi possível acessar o progresso salvo neste dispositivo.</Copy>}
      <View style={styles.row}>{lessons.map((item, index) => <Button key={item.id}
        label={(completed.includes(item.id) ? '✓ ' : '') + item.title} selected={index === active}
        onPress={() => { setActive(index); setAnswer(null); }} />)}</View>
    </Panel>
    <Panel>
      <Heading>{lesson.title}</Heading>
      <Copy>{lesson.text}</Copy>
      <Heading>{lesson.question}</Heading>
      {lesson.options.map((option, index) => <Button key={option} label={option} selected={answer === index} onPress={() => {
        setAnswer(index);
        if (index === lesson.answer) complete(lesson.id);
      }} />)}
      {answer !== null && <Copy live>{answer === lesson.answer ? 'Correto! ' : 'Ainda não. '}{lesson.feedback}</Copy>}
      {answer === lesson.answer && active < lessons.length - 1 && <Button primary label="Próxima lição"
        onPress={() => { setActive(active + 1); setAnswer(null); }} />}
    </Panel>
    <Panel>
      <Heading>Desafio: desempate</Heading>
      <Copy>Os dois jogadores têm par de reis. Qual deles ganha?</Copy>
      <CardRow cards={tieA.five} /><CardRow cards={tieB.five} />
      <View style={styles.row}>{['Primeira mão', 'Segunda mão', 'Empate'].map((label, index) =>
        <Button label={label} key={label} selected={tieAnswer === index} onPress={() => {
          setTieAnswer(index);
          if (index === 0 && compare(tieA, tieB) > 0) complete('desafio-kicker');
        }} />)}</View>
      {tieAnswer !== null && <Copy live>{tieAnswer === 0 ? 'Correto! ' : 'Ainda não. '}O ás desempata contra a dama.</Copy>}
    </Panel>
    <BestFive />
    <ActionChallenge />
    <Panel>
      <Heading>Mais prática</Heading>
      <View style={styles.row}>
        <Button label="Desafio de ranking" onPress={() => router.navigate('/maos')} />
        <Button primary label="Ir para a mesa guiada" onPress={() => router.navigate('/jogar')} />
      </View>
    </Panel>
  </Page>;
}
