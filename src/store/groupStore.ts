import { create } from 'zustand';
import { Group, Member } from '../types';
import { saveGroups, loadGroups } from '../utils/storage';
import { generateMemberColor } from '../utils/initialIcon';

let idCounter = 0;
const uid = () => `${Date.now()}_${++idCounter}_${Math.random().toString(36).slice(2, 7)}`;

interface GroupState {
  groups: Group[];
  isLoading: boolean;
}

interface GroupActions {
  loadGroups: () => Promise<void>;
  addGroup: (name: string, baseCurrency: string) => string;
  updateGroup: (id: string, patch: Partial<Pick<Group, 'name' | 'baseCurrency'>>) => void;
  deleteGroup: (id: string) => void;
  addMember: (groupId: string, name: string) => void;
  updateMember: (groupId: string, memberId: string, patch: Partial<Pick<Member, 'name' | 'color'>>) => void;
  removeMember: (groupId: string, memberId: string) => void;
}

export const useGroupStore = create<GroupState & GroupActions>((set, get) => ({
  groups: [],
  isLoading: false,

  loadGroups: async () => {
    set({ isLoading: true });
    const groups = await loadGroups();
    set({ groups, isLoading: false });
  },

  addGroup: (name, baseCurrency) => {
    const id = uid();
    const newGroup: Group = {
      id,
      name,
      baseCurrency,
      members: [],
      createdAt: new Date().toISOString(),
    };
    const groups = [...get().groups, newGroup];
    set({ groups });
    saveGroups(groups);
    return id;
  },

  updateGroup: (id, patch) => {
    const groups = get().groups.map((g) => (g.id === id ? { ...g, ...patch } : g));
    set({ groups });
    saveGroups(groups);
  },

  deleteGroup: (id) => {
    const groups = get().groups.filter((g) => g.id !== id);
    set({ groups });
    saveGroups(groups);
  },

  addMember: (groupId, name) => {
    const groups = get().groups.map((g) => {
      if (g.id !== groupId) return g;
      const color = generateMemberColor(g.members.length);
      const member: Member = { id: uid(), name, color };
      return { ...g, members: [...g.members, member] };
    });
    set({ groups });
    saveGroups(groups);
  },

  updateMember: (groupId, memberId, patch) => {
    const groups = get().groups.map((g) => {
      if (g.id !== groupId) return g;
      return {
        ...g,
        members: g.members.map((m) => (m.id === memberId ? { ...m, ...patch } : m)),
      };
    });
    set({ groups });
    saveGroups(groups);
  },

  removeMember: (groupId, memberId) => {
    const groups = get().groups.map((g) => {
      if (g.id !== groupId) return g;
      return { ...g, members: g.members.filter((m) => m.id !== memberId) };
    });
    set({ groups });
    saveGroups(groups);
  },
}));
