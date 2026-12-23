import { Tabs } from 'expo-router';
import { useWindowDimensions, View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LabProvider } from '../src/state';
import { color } from '../src/ui';

const icons = { index: '◇', jogar: '♠', maos: '▤' } as const;
export default function Layout() {
  const wide = useWindowDimensions().width >= 760;
  return <LabProvider>
    <Tabs screenOptions={({ route }) => ({
      header: () => <SafeAreaView edges={['top', 'left', 'right']} style={header.safe}>
        <View style={header.bar}><Text accessibilityRole="header" style={header.brand}>Poker Lab</Text>
          <Text style={header.subtitle}>Texas Hold’em</Text></View>
      </SafeAreaView>,
      tabBarPosition: wide ? 'left' : 'bottom',
      tabBarActiveTintColor: color.accent,
      tabBarInactiveTintColor: color.muted,
      tabBarActiveBackgroundColor: '#273522',
      tabBarStyle: { backgroundColor: color.surface, borderColor: color.border, minHeight: 62,
        width: wide ? 184 : undefined },
      tabBarLabelStyle: { fontSize: 15, fontWeight: '700' },
      tabBarIcon: ({ color: ink }) => <Text accessible={false} style={{ color: ink, fontSize: 21 }}>
        {icons[route.name as keyof typeof icons]}
      </Text>,
    })}>
      <Tabs.Screen name="index" options={{ title: 'Aprender' }} />
      <Tabs.Screen name="jogar" options={{ title: 'Jogar' }} />
      <Tabs.Screen name="maos" options={{ title: 'Mãos' }} />
    </Tabs>
  </LabProvider>;
}
const header = StyleSheet.create({
  safe: { backgroundColor: color.background },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 58, paddingHorizontal: 20,
    backgroundColor: color.background, borderBottomColor: color.border, borderBottomWidth: 1 },
  brand: { color: color.accent, fontWeight: '800', fontSize: 23, letterSpacing: -0.8 },
  subtitle: { color: color.muted, fontSize: 14 },
});
