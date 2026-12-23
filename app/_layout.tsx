import { Link, Tabs, usePathname, useRouter } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LabProvider, useGame } from '../src/state';
import { Button, color, Heading } from '../src/ui';

const destinations = [
  { path: '/', label: 'Aprender', icon: '◈' },
  { path: '/jogar', label: 'Jogar', icon: '♠' },
  { path: '/maos', label: 'Mãos', icon: '▤' },
  { path: '/perfil', label: 'Perfil e histórico', icon: '◉' },
] as const;

function Shell() {
  const wide = useWindowDimensions().width >= 760;
  const [menu, setMenu] = useState(false);
  const [focusedPath, setFocusedPath] = useState<string>();
  const router = useRouter();
  const pathname = usePathname();
  const { game, start } = useGame();
  const sidebar = <View style={s.sidebar}>
    {!wide && <Button label="Fechar menu" onPress={() => setMenu(false)} />}
    <Heading>Navegação</Heading>
    {destinations.map(item => <Link href={item.path} asChild key={item.path}>
      <Pressable accessibilityRole="link" accessibilityLabel={item.label}
      onFocus={() => setFocusedPath(item.path)} onBlur={() => setFocusedPath(undefined)}
      accessibilityState={{ selected: pathname === item.path }} onPress={() => setMenu(false)}>
      <View style={[s.link, pathname === item.path && s.current, focusedPath === item.path && s.focus]}>
        <Text style={s.icon}>{item.icon}</Text><Text style={s.label}>{item.label}</Text>
      </View>
      </Pressable>
    </Link>)}
    <View style={s.modes}>
      <Heading>Mesas</Heading>
      {(['guided', 'free'] as const).map(mode => <Button key={mode}
        label={mode === 'guided' ? 'Mesa guiada' : 'Partida livre'} selected={pathname === '/jogar' && game.mode === mode}
        onPress={() => {
          if (mode !== game.mode) start(mode);
          router.navigate('/jogar');
          setMenu(false);
        }} />)}
    </View>
  </View>;
  return <SafeAreaView style={s.safe} edges={['top', 'left', 'right', 'bottom']}>
    <View style={s.frame}>
      {wide && sidebar}
      <View style={s.body}>
        <Tabs tabBar={() => null} screenOptions={{ headerShown: false }}>
          <Tabs.Screen name="index" />
          <Tabs.Screen name="jogar" />
          <Tabs.Screen name="maos" />
          <Tabs.Screen name="perfil" />
        </Tabs>
        {!wide && <View style={s.bar}>
          <Button label="Menu" onPress={() => setMenu(true)} />
          <Text style={s.label}>{destinations.find(item => item.path === pathname)?.label}</Text>
        </View>}
      </View>
      {!wide && <Modal transparent visible={menu} onRequestClose={() => setMenu(false)} animationType="none">
        <SafeAreaView style={s.overlay}>
          <Pressable accessibilityRole="button" accessibilityLabel="Voltar ao conteúdo" onPress={() => setMenu(false)} style={StyleSheet.absoluteFill} />
          {sidebar}
        </SafeAreaView>
      </Modal>}
    </View>
  </SafeAreaView>;
}

export default function Layout() {
  return <LabProvider><Shell /></LabProvider>;
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#080808' },
  frame: { flex: 1, flexDirection: 'row' },
  body: { flex: 1, minWidth: 0 },
  sidebar: { width: 218, padding: 18, gap: 9, backgroundColor: '#0d0d0d', borderRightWidth: 1, borderColor: color.border },
  modes: { borderTopWidth: 1, borderColor: color.border, paddingTop: 18, marginTop: 16, gap: 8 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 11, borderRadius: 8, borderWidth: 1, borderColor: 'transparent' },
  current: { backgroundColor: '#251a17', borderColor: '#644437' },
  focus: { borderColor: color.accent },
  icon: { color: color.accent, fontSize: 19, width: 22 },
  label: { color: color.text, fontSize: 14, fontWeight: '700' },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 8, backgroundColor: '#0d0d0d', borderTopWidth: 1, borderColor: color.border },
  overlay: { flex: 1, backgroundColor: '#000b', flexDirection: 'row' },
});
