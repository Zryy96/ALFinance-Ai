export interface User {
  email: string;
  createdAt: any;
  updatedAt: any;
}

export interface Category {
  id: string;
  userId: string;
  type: 'income' | 'expense';
  name: string;
  icon: string;
  color: string;
  createdAt: any;
  updatedAt: any;
}

export interface Transaction {
  id: string;
  userId: string;
  type: 'income' | 'expense';
  amount: number;
  categoryId: string;
  categoryName: string;
  date: string;
  description: string;
  createdAt: any;
  updatedAt: any;
}

export interface SavingsGoal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  icon: string;
  color: string;
  createdAt: any;
  updatedAt: any;
}

export interface Budget {
  id: string;
  userId: string;
  name: string;
  limit: number;
  iconName: string;
  createdAt: any;
  updatedAt: any;
}

export type ActionType = 'TAMBAH' | 'EDIT' | 'HAPUS';

export interface ActivityLog {
  id: string;
  userId: string;
  actionType: ActionType;
  logText: string;
  createdAt: any;
}
