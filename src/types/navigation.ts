import { SplitEntry } from './models';

export type RootStackParamList = {
  MainTabs: undefined;
  GroupCreate: undefined;
  GroupDetail: { groupId: string };
  ExpenseForm: { groupId: string; expenseId?: string };
  SplitConfig: {
    groupId: string;
    expenseId?: string;
    splits: SplitEntry[];
    totalAmount: number;
    currency: string;
    onSave: (splits: SplitEntry[]) => void;
  };
  Settlement: { groupId: string };
  CurrencySetting: { groupId: string };
  MemberManage: { groupId: string };
};

export type MainTabParamList = {
  Home: undefined;
  Settings: undefined;
};
