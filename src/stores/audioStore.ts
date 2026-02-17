import { create } from 'zustand';

interface AudioState {
  enabled: boolean;
  volume: number;
  toggleAudio: () => void;
  setVolume: (v: number) => void;
}

export const useAudioStore = create<AudioState>((set) => ({
  enabled: true,
  volume: 1,
  toggleAudio: () => set((s) => ({ enabled: !s.enabled })),
  setVolume: (volume) => set({ volume }),
}));
