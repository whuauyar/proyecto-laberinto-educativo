import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Grade } from '@/core/progress/levels';

/** Perfil único en v1 (los perfiles múltiples quedan para después). Se guarda en el dispositivo. */
interface ProfileState {
  grade: Grade;
  /** Mejores estrellas por mundo. */
  best: Record<number, number>;
  played: Record<number, number>;
  setGrade: (g: Grade) => void;
  recordResult: (worldId: number, stars: number) => void;
}

export const useProfile = create<ProfileState>()(
  persist(
    (set) => ({
      grade: 3,
      best: {},
      played: {},
      setGrade: (grade) => set({ grade }),
      recordResult: (worldId, stars) =>
        set((s) => ({
          best: { ...s.best, [worldId]: Math.max(s.best[worldId] ?? 0, stars) },
          played: { ...s.played, [worldId]: (s.played[worldId] ?? 0) + 1 },
        })),
    }),
    { name: 'laberinto-perfil', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
