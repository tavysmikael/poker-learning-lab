import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Entry = {
  id: string; at: string; mode: 'guided' | 'free'; winner: 0 | 1 | null; pot: number; log: string[];
};
type Data = { active: string | null; profiles: Record<string, { name: string; hands: Entry[] }> };
const empty: Data = { active: null, profiles: {} };
const storage = 'poker-lab/perfis/v1';
const Profile = createContext<{
  name?: string; hands: Entry[]; ready: boolean; error: boolean;
  signIn: (name: string) => boolean; signOut: () => void; record: (entry: Entry) => void;
} | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(empty);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(storage).then(value => {
      if (active && value) setData(JSON.parse(value) as Data);
    }).catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (ready && !error) AsyncStorage.setItem(storage, JSON.stringify(data)).catch(() => setError(true));
  }, [data, ready, error]);

  function signIn(input: string) {
    const name = input.trim().replace(/\s+/g, ' ');
    if (!ready || name.length < 2 || name.length > 32) return false;
    const id = 'profile:' + name.normalize('NFC').toLocaleLowerCase('pt-BR');
    setData(previous => ({ active: id, profiles: previous.profiles[id] ? previous.profiles :
      { ...previous.profiles, [id]: { name, hands: [] } } }));
    return true;
  }
  function signOut() {
    setData(previous => ({ ...previous, active: null }));
  }
  function record(entry: Entry) {
    const id = data.active;
    if (!id) return;
    setData(previous => {
      const profile = previous.profiles[id];
      if (!profile || profile.hands.some(hand => hand.id === entry.id)) return previous;
      return { ...previous, profiles: { ...previous.profiles,
        [id]: { ...profile, hands: [entry, ...profile.hands].slice(0, 100) } } };
    });
  }
  const current = data.active ? data.profiles[data.active] : undefined;
  return <Profile.Provider value={{ name: current?.name, hands: current?.hands ?? [], ready, error, signIn, signOut, record }}>
    {children}
  </Profile.Provider>;
}

export function useProfile() {
  const profile = useContext(Profile);
  if (!profile) throw new Error('ProfileProvider ausente');
  return profile;
}
