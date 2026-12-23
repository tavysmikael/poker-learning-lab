import { useEffect, useState } from 'react';
import { Platform, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ranks } from '../src/cards';
import { guide } from '../src/guide';
import { legal, type Table } from '../src/poker';
import { useGame } from '../src/state';
import { Button, CardRow, color, Copy, Heading, Page, Panel, styles, Title } from '../src/ui';

const rankNames: Partial<Record<number, string>> = { 14: 'ás', 13: 'rei', 12: 'dama', 11: 'valete', 10: '10' };
const rankLabel = (rank: number) => rankNames[rank] ?? ranks[rank - 2];

function Result({ table }: { table: Table }) {
  const result = table.result;
  if (!result) return null;
  const hands = result.hands;
  const firstDifference = hands?.[0].tiebreak.findIndex((rank, index) => rank !== hands[1].tiebreak[index]) ?? -1;
  return <Panel>
    <Heading>{hands ? 'Showdown' : 'Mão encerrada'}</Heading>
    <Copy live>{result.winner === null ? 'Empate · pote dividido'
      : result.winner === 0 ? 'Você venceu' : 'O bot venceu'} · {result.amount} fichas no pote</Copy>
    {hands && <>
      <Heading>Você: {guide[hands[0].category][0]}</Heading>
      <CardRow cards={hands[0].five} best={hands[0].five} />
      <Heading>Bot: {guide[hands[1].category][0]}</Heading>
      <CardRow cards={hands[1].five} best={hands[1].five} />
      <Copy>{result.winner === null ? 'Mesma categoria e mesmos valores de desempate. O naipe não decide.'
        : hands[0].category !== hands[1].category ? 'A categoria mais alta vence antes de qualquer desempate.'
        : 'Mesma categoria. ' + guide[hands[0].category][5] +
          ' A primeira diferença foi ' + rankLabel(hands[0].tiebreak[firstDifference]) +
          ' (você) contra ' + rankLabel(hands[1].tiebreak[firstDifference]) + ' (bot).'}
      </Copy>
    </>}
    {!hands && <Copy>A desistência entrega o pote sem revelar as cartas fechadas. A parte não coberta volta para quem apostou.</Copy>}
    <Copy>Na sua vez, você conhecia suas cartas, as comunitárias já abertas e as ações do bot. As cartas do bot só são reveladas no showdown. Uma decisão defensável ainda pode perder; avalie o que você sabia na hora.</Copy>
  </Panel>;
}

export default function Play() {
  const { game, play, start } = useGame();
  const { table, mode } = game;
  const [tip, setTip] = useState(false);
  const [amount, setAmount] = useState('');
  const [amountError, setAmountError] = useState(false);
  const router = useRouter();
  const { width } = useWindowDimensions();
  const wide = width >= 1020;
  const compact = width < 760;
  const actions = legal(table);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const paint = requestAnimationFrame(() => {
      if (!performance.getEntriesByName('poker:mesa-pronta').length) performance.mark('poker:mesa-pronta');
      const lastAction = performance.getEntriesByName('poker:acao').at(-1);
      if (lastAction) {
        performance.measure('poker:acao-ate-quadro', { start: lastAction.startTime });
        performance.clearMarks('poker:acao');
      }
    });
    return () => cancelAnimationFrame(paint);
  }, [table]);
  function switchMode(nextMode: typeof mode, next = false) {
    setAmount(''); setAmountError(false); setTip(false);
    start(nextMode, next);
  }

  function submit(action: Parameters<typeof play>[0]) {
    setAmount(''); setAmountError(false); setTip(false);
    if (Platform.OS === 'web') performance.mark('poker:acao');
    play(action);
  }
  const raise = actions.raise;
  const value = amount === '' ? raise?.min : Number(amount);
  const quickActions = !table.result && <>
    {actions.check && <Button primary label="Passar" onPress={() => submit({ kind: 'check' })} />}
    {actions.call > 0 && <Button primary label={'Pagar ' + actions.call} onPress={() => submit({ kind: 'call' })} />}
    {actions.fold && <Button label="Desistir" onPress={() => submit({ kind: 'fold' })} />}
  </>;
  return <Page footer={compact && quickActions && <View style={[styles.row, local.dock]}>{quickActions}</View>}>
    <Title>Jogar</Title>
    <View style={styles.row}>
      <Button label="Mesa guiada" selected={mode === 'guided'} onPress={() => { if (mode !== 'guided') switchMode('guided'); }} />
      <Button label="Partida livre" selected={mode === 'free'} onPress={() => { if (mode !== 'free') switchMode('free'); }} />
      <Button label="Abrir guia de mãos" onPress={() => router.navigate('/maos')} />
    </View>
    <View style={wide ? local.columns : local.stacked}>
      <View style={local.main}>
        {!table.result && <Copy live>{table.street} · Sua vez</Copy>}
        <View style={local.table}>
          <Heading>Bot · {table.stacks[1]} fichas</Heading>
          <CardRow cards={table.result?.hands ? table.holes[1] : []} capacity={2} />
          <Heading>{table.street} · Pote {table.result?.amount ?? table.pot + table.bets[0] + table.bets[1]}</Heading>
          <CardRow cards={table.board} capacity={5} />
          <Heading>Você · {table.stacks[0]} fichas</Heading>
          <CardRow cards={table.holes[0]} />
          <Copy>Botão: {table.button === 0 ? 'você' : 'bot'} · Blinds: 1 / 2</Copy>
        </View>
        {!table.result && <Panel>
          <Heading>{compact ? 'Apostas e ajuda' : 'Sua decisão'}</Heading>
          <View style={styles.row}>
            {!compact && quickActions}
            {raise && <Button label="All-in" onPress={() => submit({ kind: 'raise', to: raise.max })} />}
          </View>
          {raise && <View style={styles.row}>
            <TextInput accessibilityLabel="Valor total da aposta nesta rodada" inputMode="numeric" value={amount}
              placeholder={String(raise.min)} placeholderTextColor={color.muted}
              onChangeText={text => { setAmount(text); setAmountError(false); }} style={local.input} />
            <Button label={raise.opening ? 'Apostar' : 'Aumentar para'} onPress={() => {
              if (value === undefined || !Number.isSafeInteger(value) || value < raise.min || value > raise.max) {
                setAmountError(true);
              } else submit({ kind: 'raise', to: value });
            }} />
          </View>}
          {raise && <Copy live={amountError}>{amountError ? 'Valor inválido. ' : ''}Total nesta rodada: {raise.min} a {raise.max} fichas.</Copy>}
          {mode === 'guided' && <Button label={tip ? 'Ocultar dica' : 'Ver dica'} onPress={() => setTip(!tip)} />}
          {tip && <Copy live>{actions.call ? 'Pagar iguala o valor pendente. Antes de aumentar, avalie sua mão e o tamanho do pote.'
            : 'Passar não custa fichas e permite seguir na mão. Apostar coloca mais fichas em jogo.'}</Copy>}
        </Panel>}
        <Result table={table} />
        {table.result && <Button primary label={mode === 'guided' ? 'Repetir mesa guiada' : 'Nova mão'}
          onPress={() => switchMode(mode, true)} />}
        {mode === 'free' && table.result && <Button label="Reiniciar fichas" onPress={() => switchMode('free')} />}
      </View>
      <View style={wide ? local.side : undefined}>
        <Panel>
          <Heading>Histórico da mão</Heading>
          {table.log.map((item, index) => <Copy key={index}>{item}</Copy>)}
        </Panel>
      </View>
    </View>
  </Page>;
}
const local = StyleSheet.create({
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  stacked: { gap: 16 },
  main: { flex: 1, gap: 16, minWidth: 0 },
  side: { width: 260 },
  dock: { backgroundColor: color.background, borderTopColor: color.border, borderTopWidth: 1,
    justifyContent: 'flex-end', paddingHorizontal: 16, paddingVertical: 8 },
  table: { backgroundColor: color.felt, borderColor: '#446c55', borderWidth: 1, borderRadius: 24, padding: 18, gap: 8 },
  input: { color: color.text, fontSize: 17, borderColor: color.muted, borderWidth: 1, padding: 10, borderRadius: 10, minWidth: 68, minHeight: 48 },
});
