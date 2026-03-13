import { create } from 'zustand';
import { AppSettings, DEFAULT_SETTINGS, loadSettings, saveSettings } from '../utils/storage';

interface SettingsActions {
  loadSettings: () => Promise<void>;
  toggleHaptic: () => void;
}

export const useSettingsStore = create<AppSettings & SettingsActions>((set, get) => ({
  ...DEFAULT_SETTINGS,

  loadSettings: async () => {
    const settings = await loadSettings();
    set(settings);
  },

  toggleHaptic: () => {
    const hapticEnabled = !get().hapticEnabled;
    set({ hapticEnabled });
    saveSettings({ hapticEnabled });
  },
}));
