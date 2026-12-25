import { db, auth } from './firebase';
import { collection, doc, addDoc, updateDoc, deleteDoc, getDocs, onSnapshot, query, where, orderBy, serverTimestamp, setDoc, getDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from './error';
import { Transaction, Category, SavingsGoal, Budget } from '../types';
import { demoStore } from './demoStore';

const isDemoMode = () => auth.currentUser?.isAnonymous === true;

export const INITIAL_CATEGORIES = [
  { name: 'Gaji', type: 'income' as const, icon: 'Briefcase', color: 'bg-emerald-100 text-emerald-600' },
  { name: 'Makanan & Minuman', type: 'expense' as const, icon: 'Coffee', color: 'bg-amber-100 text-amber-600' },
  { name: 'Belanja Bulanan', type: 'expense' as const, icon: 'ShoppingCart', color: 'bg-indigo-100 text-indigo-600' },
  { name: 'Transportasi', type: 'expense' as const, icon: 'Car', color: 'bg-blue-100 text-blue-600' },
  { name: 'Tagihan & Utilitas', type: 'expense' as const, icon: 'Zap', color: 'bg-rose-100 text-rose-600' },
  { name: 'Rumah', type: 'expense' as const, icon: 'Home', color: 'bg-cyan-100 text-cyan-600' },
];

export async function addTransaction(userId: string, data: Omit<Transaction, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
  if (isDemoMode()) {
    demoStore.add('transactions', data);
    return;
  }
  try {
    const transactionsRef = collection(db, 'users', userId, 'transactions');
    await addDoc(transactionsRef, {
      ...data,
      userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${userId}/transactions`);
  }
}

export async function updateTransaction(userId: string, id: string, data: Partial<Omit<Transaction, 'id' | 'userId' | 'createdAt'>>) {
  if (isDemoMode()) {
    demoStore.update('transactions', id, data);
    return;
  }
  try {
    const txRef = doc(db, 'users', userId, 'transactions', id);
    await updateDoc(txRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}/transactions/${id}`);
  }
}

export async function deleteTransaction(userId: string, id: string) {
  if (isDemoMode()) {
    demoStore.remove('transactions', id);
    return;
  }
  try {
    const txRef = doc(db, 'users', userId, 'transactions', id);
    await deleteDoc(txRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${userId}/transactions/${id}`);
    throw error;
  }
}

export async function addCategory(userId: string, data: Omit<Category, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
  if (isDemoMode()) {
    demoStore.add('categories', data);
    return;
  }
  try {
    const categoriesRef = collection(db, 'users', userId, 'categories');
    await addDoc(categoriesRef, {
      ...data,
      userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${userId}/categories`);
  }
}

export async function deleteCategory(userId: string, id: string) {
  if (isDemoMode()) {
    demoStore.remove('categories', id);
    return;
  }
  try {
    const catRef = doc(db, 'users', userId, 'categories', id);
    await deleteDoc(catRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${userId}/categories/${id}`);
    throw error;
  }
}

export async function addGoal(userId: string, data: Omit<SavingsGoal, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
  if (isDemoMode()) {
    demoStore.add('goals', data);
    return;
  }
  try {
    const goalsRef = collection(db, 'users', userId, 'goals');
    await addDoc(goalsRef, {
      ...data,
      userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${userId}/goals`);
  }
}

export async function updateGoal(userId: string, id: string, data: Partial<Omit<SavingsGoal, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>) {
  if (isDemoMode()) {
    demoStore.update('goals', id, data);
    return;
  }
  try {
    const goalRef = doc(db, 'users', userId, 'goals', id);
    await updateDoc(goalRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}/goals/${id}`);
  }
}

export async function deleteGoal(userId: string, id: string) {
  if (isDemoMode()) {
    demoStore.remove('goals', id);
    return;
  }
  try {
    const goalRef = doc(db, 'users', userId, 'goals', id);
    await deleteDoc(goalRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${userId}/goals/${id}`);
    throw error;
  }
}

export async function addBudget(userId: string, data: Omit<Budget, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
  if (isDemoMode()) {
    demoStore.add('budgets', data);
    return;
  }
  try {
    const budgetsRef = collection(db, 'users', userId, 'budgets');
    await addDoc(budgetsRef, {
      ...data,
      userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${userId}/budgets`);
  }
}

export async function deleteBudget(userId: string, id: string) {
  if (isDemoMode()) {
    demoStore.remove('budgets', id);
    return;
  }
  try {
    const budgetRef = doc(db, 'users', userId, 'budgets', id);
    await deleteDoc(budgetRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${userId}/budgets/${id}`);
    throw error;
  }
}

export async function ensureInitialCategories(userId: string) {
  if (isDemoMode()) {
    return; // Handled in initDemoData
  }
  try {
    const categoriesRef = collection(db, 'users', userId, 'categories');
    const snap = await getDocs(categoriesRef);
    if (snap.empty) {
      for (const cat of INITIAL_CATEGORIES) {
        await addDoc(categoriesRef, {
          ...cat,
          userId,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${userId}/categories`);
  }
}

export function subscribeToTransactions(userId: string, callback: (transactions: Transaction[]) => void) {
  if (isDemoMode()) {
    return demoStore.subscribe('transactions', callback);
  }
  const q = query(collection(db, 'users', userId, 'transactions'), orderBy('date', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const txs: Transaction[] = [];
    snapshot.forEach(doc => {
      txs.push({ id: doc.id, ...doc.data() } as Transaction);
    });
    callback(txs);
  }, error => {
    handleFirestoreError(error, OperationType.LIST, `users/${userId}/transactions`);
  });
}

export function subscribeToCategories(userId: string, callback: (categories: Category[]) => void) {
  if (isDemoMode()) {
    return demoStore.subscribe('categories', callback);
  }
  const q = query(collection(db, 'users', userId, 'categories'), orderBy('name', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const cats: Category[] = [];
    snapshot.forEach(doc => {
      cats.push({ id: doc.id, ...doc.data() } as Category);
    });
    callback(cats);
  }, error => {
    handleFirestoreError(error, OperationType.LIST, `users/${userId}/categories`);
  });
}

export function subscribeToGoals(userId: string, callback: (goals: SavingsGoal[]) => void) {
  if (isDemoMode()) {
    return demoStore.subscribe('goals', callback);
  }
  const q = query(collection(db, 'users', userId, 'goals'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const goals: SavingsGoal[] = [];
    snapshot.forEach(doc => {
      goals.push({ id: doc.id, ...doc.data() } as SavingsGoal);
    });
    callback(goals);
  }, error => {
    handleFirestoreError(error, OperationType.LIST, `users/${userId}/goals`);
  });
}

export function subscribeToBudgets(userId: string, callback: (budgets: Budget[]) => void) {
  if (isDemoMode()) {
    return demoStore.subscribe('budgets', callback);
  }
  const q = query(collection(db, 'users', userId, 'budgets'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const budgets: Budget[] = [];
    snapshot.forEach(doc => {
      budgets.push({ id: doc.id, ...doc.data() } as Budget);
    });
    callback(budgets);
  }, error => {
    handleFirestoreError(error, OperationType.LIST, `users/${userId}/budgets`);
  });
}

export async function addActivityLog(userId: string, data: { actionType: string, logText: string }) {
  if (isDemoMode()) {
    demoStore.add('logs', data);
    return;
  }
  try {
    const logsRef = collection(db, 'users', userId, 'activity_logs');
    await addDoc(logsRef, {
      ...data,
      userId,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${userId}/activity_logs`);
  }
}

export function subscribeToActivityLogs(userId: string, callback: (logs: any[]) => void) {
  if (isDemoMode()) {
    return demoStore.subscribe('logs', callback);
  }
  const q = query(collection(db, 'users', userId, 'activity_logs'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const logs: any[] = [];
    snapshot.forEach(doc => {
      logs.push({ id: doc.id, ...doc.data() });
    });
    callback(logs);
  }, error => {
    handleFirestoreError(error, OperationType.LIST, `users/${userId}/activity_logs`);
  });
}
