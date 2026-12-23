import { memo, useState, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { cardText, type Card } from './cards.ts';

export const color = {
  background: '#080808', surface: '#111111', border: '#2d2b29', felt: '#0b3028',
  text: '#f3f5ee', muted: '#bfb7ae', accent: '#fac19c', ink: '#261309',
};

export function Page({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return <View style={styles.page}>
    <ScrollView style={styles.page} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <View style={styles.content}>{children}</View>
    </ScrollView>
    {footer}
  </View>;
}
export function Title({ children }: { children: ReactNode }) {
  return <Text accessibilityRole="header" style={styles.title}>{children}</Text>;
}
export function Heading({ children }: { children: ReactNode }) {
  return <Text accessibilityRole="header" style={styles.heading}>{children}</Text>;
}
export function Copy({ children, live }: { children: ReactNode; live?: boolean }) {
  return <Text accessibilityLiveRegion={live ? 'polite' : undefined} style={styles.copy}>{children}</Text>;
}
export function Panel({ children }: { children: ReactNode }) {
  return <View style={styles.panel}>{children}</View>;
}
export function Button({ label, onPress, primary = false, selected, icon }: {
  label: string; onPress: () => void; primary?: boolean; selected?: boolean; icon?: string;
}) {
  const [focused, setFocused] = useState(false);
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }}
    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onPress={onPress}
    style={({ pressed }) => [styles.button, (primary || selected) && styles.primary,
      focused && styles.focused, pressed && styles.pressed]}>
    <Text style={[styles.buttonText, (primary || selected) && styles.primaryText]}>{icon ?? label}</Text>
  </Pressable>;
}
const suitNames = { '♠': 'espadas', '♥': 'copas', '♦': 'ouros', '♣': 'paus' };
export const CardRow = memo(function CardRow({ cards, best, capacity = cards.length }: {
  cards: readonly Card[]; best?: readonly Card[]; capacity?: number;
}) {
  return <View style={styles.row}>{Array.from({ length: capacity }, (_, index) => {
    const card = cards[index];
    if (!card) return <View accessible accessibilityLabel="Carta não revelada" key={index} style={[styles.card, styles.blank]}>
      <Text style={styles.copy}>?</Text>
    </View>;
    const counts = best?.includes(card);
    const red = card.suit === '♥' || card.suit === '♦';
    return <View accessible accessibilityLabel={cardText(card).slice(0, -1) + ' de ' + suitNames[card.suit] +
      (best ? counts ? ', conta na melhor mão' : ', fora da melhor mão' : '')}
      key={index} style={[styles.card, counts && styles.best, best && !counts && styles.discarded]}>
      <Text style={[styles.cardText, red && styles.red]}>{cardText(card)}</Text>
    </View>;
  })}</View>;
});

export const styles = StyleSheet.create({
  page: { backgroundColor: color.background, flex: 1 },
  scroll: { padding: 18, paddingBottom: 36 },
  content: { alignSelf: 'center', width: '100%', maxWidth: 1100, gap: 16 },
  title: { color: color.text, fontSize: 42, fontWeight: '800', letterSpacing: -2 },
  heading: { color: color.text, fontSize: 22, fontWeight: '700' },
  copy: { color: color.muted, fontSize: 16, lineHeight: 24 },
  panel: { backgroundColor: color.surface, borderColor: color.border, borderWidth: 1, borderRadius: 18, padding: 16, gap: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  button: { borderColor: color.border, borderWidth: 2, borderRadius: 11, minHeight: 48,
    paddingHorizontal: 14, paddingVertical: 9, justifyContent: 'center', backgroundColor: color.surface },
  buttonText: { color: color.text, fontSize: 16, fontWeight: '700' },
  primary: { backgroundColor: color.accent, borderColor: color.accent },
  primaryText: { color: color.ink },
  focused: { borderColor: '#8ad9ff', ...(Platform.OS === 'web' ? { outlineColor: '#8ad9ff', outlineWidth: 2, outlineStyle: 'solid' } as const : {}) },
  pressed: { opacity: 0.78 },
  card: { borderWidth: 3, borderColor: '#e4e7dc', backgroundColor: '#f5f6ed',
    minWidth: 43, minHeight: 57, paddingHorizontal: 3, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  blank: { backgroundColor: '#223d32', borderColor: '#456558' },
  best: { borderColor: '#77a32b', backgroundColor: '#e9ffc4' },
  discarded: { backgroundColor: '#c5cdc5', borderColor: '#818d84' },
  cardText: { color: '#152018', fontSize: 20, fontWeight: '800' },
  red: { color: '#a51c36' },
});
