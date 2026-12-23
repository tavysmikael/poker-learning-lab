import { Link, Tabs, usePathname, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
  const [menu, setMenu] = useState(false);
  const [focusedPath, setFocusedPath] = useState<string>();
  const router = useRouter();
  const pathname = usePathname();
  const { game, start } = useGame();
  const sidebar = <ScrollView style={s.sidebar} contentContainerStyle={s.sidebarContent}>
    <Button label="Fechar menu" onPress={() => setMenu(false)} />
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
  </ScrollView>;
  return <SafeAreaView style={s.safe} edges={['top', 'left', 'right', 'bottom']}>
    <View style={s.frame}>
      <KeyboardAvoidingView style={s.body} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.header}>
          <Button label="Menu" icon="☰" onPress={() => setMenu(true)} />
          <Text style={s.label}>{destinations.find(item => item.path === pathname)?.label}</Text>
        </View>
        <Tabs tabBar={() => null} screenOptions={{ headerShown: false }}>
          <Tabs.Screen name="index" />
          <Tabs.Screen name="jogar" />
          <Tabs.Screen name="maos" />
          <Tabs.Screen name="perfil" />
        </Tabs>
        <View style={s.bar}>
          {destinations.map(item => {
            const label = item.path === '/perfil' ? 'Perfil' : item.label;
            return <Link href={item.path} key={item.path} asChild>
              <Pressable accessibilityRole="link" accessibilityLabel={label}
                accessibilityState={{ selected: pathname === item.path }} style={s.tabTarget}
                onFocus={() => setFocusedPath(item.path)} onBlur={() => setFocusedPath(undefined)}>
                <View style={[s.tab, pathname === item.path && s.current, focusedPath === item.path && s.focus]}>
                  <Text style={s.tabIcon}>{item.icon}</Text><Text style={s.tabLabel}>{label}</Text>
                </View>
              </Pressable>
            </Link>;
          })}
        </View>
      </KeyboardAvoidingView>
      <Modal transparent visible={menu} onRequestClose={() => setMenu(false)} animationType="none">
        <SafeAreaView style={s.overlay}>
          <Pressable accessibilityRole="button" accessibilityLabel="Voltar ao conteúdo" onPress={() => setMenu(false)} style={StyleSheet.absoluteFill} />
          {sidebar}
        </SafeAreaView>
      </Modal>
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
  sidebar: { width: 254, maxWidth: '85%', flexGrow: 0, backgroundColor: '#0d0d0d', borderRightWidth: 1, borderColor: color.border },
  sidebarContent: { padding: 18, gap: 9 },
  modes: { borderTopWidth: 1, borderColor: color.border, paddingTop: 18, marginTop: 16, gap: 8 },
  link: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 11, borderRadius: 8, borderWidth: 1, borderColor: 'transparent' },
  current: { backgroundColor: '#251a17', borderColor: '#644437' },
  focus: { borderColor: color.accent },
  icon: { color: color.accent, fontSize: 19, width: 22 },
  label: { color: color.text, fontSize: 14, fontWeight: '700' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 4,
    borderBottomWidth: 1, borderColor: color.border, backgroundColor: '#0d0d0d' },
  bar: { flexDirection: 'row', alignSelf: 'center', width: '94%', maxWidth: 448, gap: 4,
    marginTop: 4, marginBottom: 6, padding: 4, borderRadius: 21, borderWidth: 1,
    backgroundColor: '#141311', borderColor: '#3c342e' },
  tabTarget: { flex: 1, minWidth: 0 },
  tab: { minHeight: 49, alignItems: 'center', justifyContent: 'center', borderRadius: 16,
    borderWidth: 1, borderColor: 'transparent' },
  tabIcon: { color: color.accent, fontSize: 19, lineHeight: 20 },
  tabLabel: { color: color.text, fontSize: 12, fontWeight: '700' },
  overlay: { flex: 1, backgroundColor: '#000b', flexDirection: 'row' },
});
