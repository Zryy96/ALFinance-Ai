import { Transaction, Category, SavingsGoal, Budget, ActivityLog } from '../types';
import { INITIAL_CATEGORIES } from './db';

const genId = () => Date.now().toString(36) + Math.random().toString(36).substring(2);

type Listeners = {
  transactions: Set<(data: Transaction[]) => void>;
  categories: Set<(data: Category[]) => void>;
  goals: Set<(data: SavingsGoal[]) => void>;
  budgets: Set<(data: Budget[]) => void>;
  logs: Set<(data: ActivityLog[]) => void>;
};

const listeners: Listeners = {
  transactions: new Set(),
  categories: new Set(),
  goals: new Set(),
  budgets: new Set(),
  logs: new Set(),
};

function getStorage<T>(key: string, defaultValue: T): T {
  const data = sessionStorage.getItem(`demo_${key}`);
  if (data) {
    try {
      return JSON.parse(data);
    } catch(e) {}
  }
  return defaultValue;
}

function setStorage<T>(key: string, value: T) {
  sessionStorage.setItem(`demo_${key}`, JSON.stringify(value));
}

// Initial Data Population for Demo Mode
export function initDemoData() {
  if (!sessionStorage.getItem('demo_seeded')) {
    const defaultCats = INITIAL_CATEGORIES.map(c => ({ 
      id: genId(), 
      userId: 'demo', 
      createdAt: new Date().toISOString(), 
      updatedAt: new Date().toISOString(), 
      ...c 
    }));
    setStorage('categories', defaultCats);
    
    // basic mock transaction
    const salaryCat = defaultCats.find(c => c.type === 'income');
    setStorage('transactions', [
      { 
        id: genId(), 
        userId: 'demo', 
        amount: 5000000, 
        type: 'income', 
        description: 'Gaji Bulanan', 
        date: new Date().toISOString().split('T')[0], 
        categoryId: salaryCat?.id || '', 
        categoryName: salaryCat?.name || 'Gaji' 
      },
    ]);
    
    // mock goal
    setStorage('goals', [
      {
        id: genId(),
        userId: 'demo',
        name: 'Dana Darurat',
        targetAmount: 10000000,
        currentAmount: 2000000,
        deadline: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]
      }
    ]);
    
    sessionStorage.setItem('demo_seeded', '1');
  }
}

export const demoStore = {
  subscribe(model: keyof Listeners, callback: any) {
    initDemoData();
    listeners[model].add(callback);
    callback(getStorage(model, []));
    return () => listeners[model].delete(callback);
  },
  
  notify(model: keyof Listeners) {
    const data = getStorage(model, []);
    listeners[model].forEach(cb => cb(data));
  },

  getAll(model: keyof Listeners) {
    return getStorage(model, []);
  },
  
  add(model: keyof Listeners, data: any) {
    const current = getStorage<any[]>(model, []);
    current.push({ ...data, id: genId(), userId: 'demo', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    setStorage(model, current);
    this.notify(model);
  },
  
  update(model: keyof Listeners, id: string, data: any) {
    const current = getStorage<any[]>(model, []);
    const idx = current.findIndex(item => item.id === id);
    if (idx !== -1) {
      current[idx] = { ...current[idx], ...data, updatedAt: new Date().toISOString() };
      setStorage(model, current);
      this.notify(model);
    }
  },
  
  remove(model: keyof Listeners, id: string) {
    const current = getStorage<any[]>(model, []);
    const filtered = current.filter(item => item.id !== id);
    setStorage(model, filtered);
    this.notify(model);
  }
};
