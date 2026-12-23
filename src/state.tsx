import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { act, advanceBot, deal, guided, type Action, type Table } from './poker.ts';

type Mode = 'guided' | 'free';
interface Game { mode: Mode; table: Table }
const key = 'poker-lab/progresso/v1';
const initial = (): Game => ({ mode: 'guided', table: guided() });
const GameStore = createContext<{
  game: Game; start: (mode: Mode, next?: boolean) => void; play: (action: Action) => void;
} | null>(null);
const ProgressStore = createContext<{
  completed: string[]; complete: (id: string) => void; ready: boolean; storageError: boolean;
} | null>(null);

function ProgressProvider({ children }: { children: ReactNode }) {
  const [completed, setCompleted] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(key).then(value => {
      if (!active || !value) return;
      const data: unknown = JSON.parse(value);
      if (Array.isArray(data)) {
        const saved = data.filter((id): id is string => typeof id === 'string');
        setCompleted(previous => [...new Set([...saved, ...previous])]);
      }
    }).catch(() => { if (active) setStorageError(true); })
      .finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (ready && completed.length > 0) {
      AsyncStorage.setItem(key, JSON.stringify(completed)).catch(() => setStorageError(true));
    }
  }, [completed, ready]);

  function complete(id: string) {
    setCompleted(previous => previous.includes(id) ? previous : [...previous, id]);
  }
  return <ProgressStore.Provider value={{ completed, complete, ready, storageError }}>{children}</ProgressStore.Provider>;
}

function GameProvider({ children }: { children: ReactNode }) {
  const [game, setGame] = useState(initial);
  function start(mode: Mode, next = false) {
    setGame(previous => {
      if (mode === 'guided') return initial();
      const last = previous.table;
      const continueMatch = next && previous.mode === 'free' && last.result && last.stacks.every(stack => stack > 0);
      const table = continueMatch ? deal(last.button === 0 ? 1 : 0, last.stacks) : deal(0, [40, 40]);
      return { mode, table: advanceBot(table, false) };
    });
  }
  function play(action: Action) {
    setGame(previous => {
      const { mode, table } = previous;
      if (table.result || table.turn !== 0) return previous;
      try {
        return { mode, table: advanceBot(act(table, action), mode === 'guided') };
      } catch {
        return previous;
      }
    });
  }
  return <GameStore.Provider value={{ game, start, play }}>{children}</GameStore.Provider>;
}

export function LabProvider({ children }: { children: ReactNode }) {
  return <ProgressProvider><GameProvider>{children}</GameProvider></ProgressProvider>;
}

export function useProgress() {
  const value = useContext(ProgressStore);
  if (!value) throw new Error('LabProvider ausente');
  return value;
}

export function useGame() {
  const value = useContext(GameStore);
  if (!value) throw new Error('LabProvider ausente');
  return value;
}
