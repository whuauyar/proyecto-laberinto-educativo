import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { Grade } from '@/core/progress/levels';
import type { AvatarId } from '@/ui/Avatar';

/** Perfil único en v1 (los perfiles múltiples quedan para después). Se guarda en el dispositivo. */
interface ProfileState {
  grade: Grade;
  /** Mejores estrellas por mundo. */
  best: Record<number, number>;
  played: Record<number, number>;
  avatar: AvatarId;
  name: string;
  /** Ya se mostró la elección de compañero (para no insistir si eligió «Ahora no»). */
  avatarAsked: boolean;
  /** true: todas las puertas de + − ÷ en formato cuaderno. false: solo la última. */
  cuaderno: boolean;
  /** Voz y música del compañero. */
  sound: boolean;
  setCompanion: (avatar: AvatarId, name: string) => void;
  skipCompanion: () => void;
  setCuaderno: (v: boolean) => void;
  setSound: (v: boolean) => void;
  setGrade: (g: Grade) => void;
  recordResult: (worldId: number, stars: number) => void;
}

export const useProfile = create<ProfileState>()(
  persist(
    (set) => ({
      grade: 3,
      best: {},
      played: {},
      avatar: 'tortu',
      name: '',
      avatarAsked: false,
      cuaderno: true,
      sound: true,
      setCompanion: (avatar, name) => set({ avatar, name: name.trim().slice(0, 20), avatarAsked: true }),
      skipCompanion: () => set({ avatarAsked: true }),
      setCuaderno: (cuaderno) => set({ cuaderno }),
      setSound: (sound) => set({ sound }),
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
