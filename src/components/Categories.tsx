import React, { useState, useEffect } from 'react';
import { Plus, Search, MoreVertical, Tag, Trash2, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { subscribeToCategories, ensureInitialCategories, addCategory, deleteCategory, addActivityLog } from '../lib/db';
import { Category } from '../types';
import { IconMap, COLOR_OPTIONS } from '../lib/icons';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';

export default function Categories() {
  const { user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newCat, setNewCat] = useState<{
    name: string;
    type: 'income' | 'expense';
    icon: string;
    color: string;
  }>({ name: '', type: 'expense', icon: 'Tag', color: COLOR_OPTIONS[0] });
  const [deleteConfirmCat, setDeleteConfirmCat] = useState<{id: string, name: string} | null>(null);

  useEffect(() => {
    if (!user) {
      setCategories([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    let unsubscribe: () => void;
    let isMounted = true;

    ensureInitialCategories(user.uid).catch(err => console.error("ensureInitialCategories", err)).finally(() => {
      if (!isMounted) return;
      unsubscribe = subscribeToCategories(user.uid, (data) => {
        setCategories(data);
        setLoading(false);
      });
    });

    return () => {
      isMounted = false;
      if (unsubscribe) unsubscribe();
    };
  }, [user]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newCat.name.trim()) return;
    await addCategory(user.uid, newCat);
    await addActivityLog(user.uid, {
      actionType: 'TAMBAH',
      logText: `Menambahkan kategori baru: '${newCat.name}'`
    });
    setIsAddOpen(false);
    setNewCat({ name: '', type: 'expense', icon: 'Tag', color: COLOR_OPTIONS[0] });
  };

  const handleDelete = async (id: string, name: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!user) return;
    setDeleteConfirmCat({id, name});
  };

  const confirmDeleteCategory = async () => {
    if (!user || !deleteConfirmCat) return;
    try {
      await deleteCategory(user.uid, deleteConfirmCat.id);
      await addActivityLog(user.uid, {
        actionType: 'HAPUS',
        logText: `Menghapus kategori: '${deleteConfirmCat.name}'`
      });
      setDeleteConfirmCat(null);
    } catch (error) {
      console.error("Error deleting category:", error);
      alert("Terjadi kesalahan saat menghapus kategori.");
    }
  };

  const cancelDeleteCategory = () => {
    setDeleteConfirmCat(null);
  };

  const filteredCategories = categories.filter((cat) => 
    cat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col w-full h-full pb-12 relative">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Kategori
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Kelola kategori untuk transaksi pemasukan dan pengeluaran Anda.
          </p>
        </div>
        <button 
          onClick={() => setIsAddOpen(true)}
          disabled={!user}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-5 h-5" />
          <span>Tambah Kategori</span>
        </button>
      </header>

      <div className="bg-white/80 backdrop-blur-md rounded-3xl p-4 border border-slate-100 shadow-sm mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-11 pr-4 py-3 bg-slate-50 border-0 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 rounded-2xl transition-all"
            placeholder="Cari kategori..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {!user ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
           <Tag className="w-16 h-16 text-slate-300 mb-4" />
           <h3 className="text-xl font-bold text-slate-700">Silakan Masuk</h3>
           <p className="text-slate-500 mt-2">Anda perlu masuk untuk melihat dan mengelola kategori.</p>
        </div>
      ) : loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCategories.map((category) => {
            const Icon = IconMap[category.icon] || Tag;
            const isIncome = category.type === 'income';
            
            return (
              <div key={category.id} className="bg-white/80 backdrop-blur-md rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow group flex flex-col justify-between h-full relative overflow-hidden">
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={(e) => handleDelete(category.id, category.name, e)} className="text-slate-400 hover:text-rose-600 p-2 rounded-full hover:bg-rose-50 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-col gap-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 ${category.color}`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg">{category.name}</h3>
                    <div className="mt-2 inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider bg-slate-50">
                      <span className={isIncome ? 'text-emerald-600' : 'text-rose-600'}>
                        {isIncome ? 'Pemasukan' : 'Pengeluaran'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {filteredCategories.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-500 bg-white/50 rounded-3xl border border-slate-100 border-dashed">
               <Tag className="w-12 h-12 mx-auto text-slate-300 mb-4" />
               <p className="font-medium text-slate-600">Kategori tidak ditemukan</p>
            </div>
          )}
        </div>
      )}

      {/* ADD MODAL */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-800">Tambah Kategori Baru</h3>
              <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Nama Kategori</label>
                <input 
                  type="text" 
                  value={newCat.name}
                  onChange={e => setNewCat({...newCat, name: e.target.value})}
                  required
                  className="w-full px-4 py-3 bg-slate-50 border-0 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-indigo-600 rounded-xl transition-all"
                  placeholder="Misal: Bensin"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  type="button"
                  onClick={() => setNewCat({...newCat, type: 'expense'})}
                  className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-colors ${newCat.type === 'expense' ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >Pengeluaran</button>
                <button 
                  type="button"
                  onClick={() => setNewCat({...newCat, type: 'income'})}
                  className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-colors ${newCat.type === 'income' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >Pemasukan</button>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Warna</label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewCat({...newCat, color})}
                      className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${newCat.color === color ? 'border-indigo-600 scale-110 shadow-sm' : 'border-transparent'}`}
                    >
                      <div className={`w-8 h-8 rounded-full ${color.split(' ')[0]}`}></div>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Ikon</label>
                <div className="w-full h-40 overflow-y-auto bg-slate-50 rounded-xl p-3 grid grid-cols-4 sm:grid-cols-5 gap-2 border border-slate-200">
                  {Object.keys(IconMap).map(iconName => {
                    const IconComp = IconMap[iconName];
                    return (
                      <button
                        key={iconName}
                        type="button"
                        onClick={() => setNewCat({...newCat, icon: iconName})}
                        className={`aspect-square rounded-xl flex items-center justify-center transition-colors ${newCat.icon === iconName ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-500 hover:bg-slate-100 border border-slate-200'}`}
                      >
                        <IconComp className="w-6 h-6" />
                      </button>
                    )
                  })}
                </div>
              </div>
              <div className="pt-2">
                <button type="submit" className="w-full py-3.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200">
                  Simpan Kategori
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {deleteConfirmCat && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-sm overflow-hidden p-6 text-center">
            <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4 text-rose-600">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-xl text-slate-800 mb-2">Hapus Kategori?</h3>
            <p className="text-slate-500 mb-6">Yakin ingin menghapus kategori "{deleteConfirmCat.name}"?</p>
            <div className="flex gap-3">
              <button 
                onClick={cancelDeleteCategory}
                className="flex-1 py-3 px-4 rounded-xl font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                Batal
              </button>
              <button 
                onClick={confirmDeleteCategory}
                className="flex-1 py-3 px-4 rounded-xl font-bold bg-rose-600 text-white hover:bg-rose-700 transition-colors"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
