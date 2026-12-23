import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { useProfile } from '../src/profile';
import { Button, color, Copy, Heading, Page, Panel, Title } from '../src/ui';

export default function ProfileScreen() {
  const { name, hands, ready, error, signIn, signOut } = useProfile();
  const [input, setInput] = useState('');
  const [invalid, setInvalid] = useState(false);
  const [open, setOpen] = useState<string>();
  return <Page>
    <Title>Perfil e histórico</Title>
    {error && <Copy live>O armazenamento local está indisponível. Alterações podem não ser salvas.</Copy>}
    {!ready ? <Copy>Carregando histórico…</Copy> : !name ? <Panel>
      <Heading>Entrar no perfil local</Heading>
      <Copy>Use um nome para guardar suas mãos neste dispositivo. Não há senha, sincronização ou proteção contra outras pessoas que usam o mesmo dispositivo.</Copy>
      <TextInput accessibilityLabel="Nome do perfil" placeholder="Seu nome" placeholderTextColor={color.muted}
        autoComplete="off" maxLength={32} value={input} onChangeText={setInput} style={local.input} />
      <Button primary label="Entrar" onPress={() => { if (signIn(input)) { setInput(''); setInvalid(false); } else setInvalid(true); }} />
      {invalid && <Copy live>Informe um nome de 2 a 32 caracteres.</Copy>}
    </Panel> : <>
      <Panel><Heading>{name}</Heading><Copy>As últimas 100 mãos finalizadas neste perfil são salvas localmente.</Copy>
        <Button label="Sair do perfil" onPress={() => { setOpen(undefined); signOut(); }} />
      </Panel>
      <Heading>Histórico de partidas</Heading>
      {!hands.length && <Copy>Nenhuma mão salva neste perfil.</Copy>}
      {hands.map((entry, index) => <Panel key={entry.id}>
        <Heading>{entry.winner === null ? 'Empate' : entry.winner === 0 ? 'Vitória' : 'Derrota'} · {entry.pot} fichas</Heading>
        <Copy>{entry.mode === 'guided' ? 'Mesa guiada' : 'Partida livre'} · {new Date(entry.at).toLocaleString('pt-BR')}</Copy>
        <Button label={(entry.id === open ? 'Ocultar' : 'Ver') + ' ações da mão ' + (hands.length - index)}
          onPress={() => setOpen(entry.id === open ? undefined : entry.id)} />
        {entry.id === open && entry.log.map((line, step) => <Copy key={step}>{line}</Copy>)}
      </Panel>)}
    </>}
  </Page>;
}

const local = StyleSheet.create({ input: { color: color.text, backgroundColor: color.background,
  borderWidth: 1, borderColor: color.border, borderRadius: 8, minHeight: 48, paddingHorizontal: 12, fontSize: 16 } });
