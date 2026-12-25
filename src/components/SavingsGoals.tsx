import React, { useState, useEffect } from 'react';
import { Target, Plus, X, Trash2, Edit2, Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { SavingsGoal } from '../types';
import { subscribeToGoals, addGoal, updateGoal, deleteGoal } from '../lib/db';
import { IconMap, COLOR_OPTIONS } from '../lib/icons';
import { differenceInDays, parseISO } from 'date-fns';

const formatRupiah = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export default function SavingsGoals() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [deleteConfirmGoal, setDeleteConfirmGoal] = useState<string | null>(null);
  
  // Data State
  const [formData, setFormData] = useState({
    name: '',
    targetAmount: '',
    currentAmount: '',
    deadline: '',
    icon: 'Target',
    color: COLOR_OPTIONS[0]
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setGoals([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsub = subscribeToGoals(user.uid, (data) => {
      setGoals(data);
      setLoading(false);
    });

    return () => unsub();
  }, [user]);

  const resetForm = () => {
    setFormData({
      name: '',
      targetAmount: '',
      currentAmount: '',
      deadline: '',
      icon: 'Target',
      color: COLOR_OPTIONS[0]
    });
    setEditingId(null);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    await addGoal(user.uid, {
      name: formData.name,
      targetAmount: parseFloat(formData.targetAmount),
      currentAmount: parseFloat(formData.currentAmount) || 0,
      deadline: formData.deadline,
      icon: formData.icon,
      color: formData.color,
    });

    resetForm();
    setIsAddOpen(false);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !editingId) return;

    await updateGoal(user.uid, editingId, {
      name: formData.name,
      targetAmount: parseFloat(formData.targetAmount),
      currentAmount: parseFloat(formData.currentAmount),
      deadline: formData.deadline,
      icon: formData.icon,
      color: formData.color,
    });

    resetForm();
    setIsEditOpen(false);
  };

  const handleDelete = async (id: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setDeleteConfirmGoal(id);
  };

  const confirmDeleteGoal = async () => {
    if (!user || !deleteConfirmGoal) return;
    try {
      await deleteGoal(user.uid, deleteConfirmGoal);
      setDeleteConfirmGoal(null);
    } catch (error) {
      console.error("Gagal menghapus target", error);
      alert("Gagal menghapus target tabungan.");
    }
  };

  const cancelDeleteGoal = () => {
    setDeleteConfirmGoal(null);
  };

  const openEdit = (goal: SavingsGoal) => {
    setFormData({
      name: goal.name,
      targetAmount: goal.targetAmount.toString(),
      currentAmount: goal.currentAmount.toString(),
      deadline: goal.deadline,
      icon: goal.icon,
      color: goal.color
    });
    setEditingId(goal.id);
    setIsEditOpen(true);
  };

  return (
    <div className="flex flex-col w-full h-full pb-12">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Target Tabungan
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Tetapkan dan pantau progres tujuan keuangan Anda.
          </p>
        </div>
        <button 
          onClick={() => { resetForm(); setIsAddOpen(true); }}
          disabled={!user}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-5 h-5" />
          <span>Tambah Target</span>
        </button>
      </header>

      {!user ? (
        <div className="flex flex-col items-center justify-center py-20 text-center w-full">
           <Target className="w-16 h-16 text-slate-300 mb-4" />
           <h3 className="text-xl font-bold text-slate-700">Silakan Masuk</h3>
           <p className="text-slate-500 mt-2">Anda perlu masuk untuk menggunakan fitur target tabungan.</p>
        </div>
      ) : loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {goals.map((goal) => {
            const Icon = IconMap[goal.icon] || Target;
            const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
            const isCompleted = progress >= 100;
            
            // Calculate days remaining
            let daysLeft = 0;
            let isOverdue = false;
            if (goal.deadline) {
              const dLeft = differenceInDays(parseISO(goal.deadline), new Date());
              daysLeft = Math.abs(dLeft);
              isOverdue = dLeft < 0;
            }

            return (
              <div key={goal.id} className="bg-white/80 backdrop-blur-md rounded-3xl p-6 border border-slate-100 shadow-sm flex flex-col hover:shadow-md transition-all group relative">
                
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                  <button onClick={() => openEdit(goal)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={(e) => handleDelete(goal.id, e)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-start gap-4 mb-6 pr-16">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 ${goal.color}`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg leading-tight">{goal.name}</h3>
                    <p className="text-sm text-slate-500 mt-1 flex items-center gap-1">
                      {goal.deadline ? (
                        isOverdue ? <span className="text-rose-500 font-medium">Terlewat {daysLeft} hari</span> : <span>Sisa {daysLeft} hari</span>
                      ) : (
                        <span>Tanpa tenggat waktu</span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex-grow space-y-4">
                  <div className="flex justify-between items-end mb-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Terkumpul</p>
                      <p className={`font-bold text-xl ${isCompleted ? 'text-emerald-600' : 'text-slate-800'}`}>{formatRupiah(goal.currentAmount)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Target</p>
                      <p className="font-bold text-slate-600">{formatRupiah(goal.targetAmount)}</p>
                    </div>
                  </div>

                  <div className="relative h-4 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ease-out ${isCompleted ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between items-center text-sm font-semibold">
                    <span className={isCompleted ? 'text-emerald-600' : 'text-indigo-600'}>{progress.toFixed(1)}%</span>
                    {isCompleted && <span className="text-emerald-600 flex items-center gap-1"><Check className="w-4 h-4"/> Tercapai</span>}
                  </div>
                </div>
              </div>
            );
          })}
          
          {goals.length === 0 && (
            <div className="col-span-full py-16 text-center text-slate-500 bg-white/50 rounded-3xl border border-slate-100 border-dashed">
               <Target className="w-12 h-12 mx-auto text-slate-300 mb-4" />
               <p className="font-medium text-slate-600">Belum ada target tabungan</p>
               <button onClick={() => { resetForm(); setIsAddOpen(true); }} className="mt-4 text-indigo-600 font-semibold hover:text-indigo-700">Buat Target Pertama</button>
            </div>
          )}
        </div>
      )}

      {/* ADD/EDIT MODAL */}
      {(isAddOpen || isEditOpen) && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="font-bold text-slate-800">{isEditOpen ? 'Ubah Target' : 'Tambah Target Baru'}</h3>
              <button onClick={() => { setIsAddOpen(false); setIsEditOpen(false); resetForm(); }} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-2 rounded-full transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={isEditOpen ? handleUpdate : handleAdd} className="p-6 space-y-6 overflow-y-auto">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Nama Tujuan</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  required
                  className="w-full px-4 py-3 bg-slate-50 border-0 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-indigo-600 rounded-xl transition-all"
                  placeholder="Misal: Beli Laptop Baru"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Total Target (Rp)</label>
                <input 
                  type="number" 
                  value={formData.targetAmount}
                  onChange={e => setFormData({...formData, targetAmount: e.target.value})}
                  required
                  min="0"
                  className="w-full px-4 py-3 bg-slate-50 border-0 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-indigo-600 rounded-xl transition-all font-mono"
                  placeholder="10000000"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Terkumpul Saat Ini (Rp)</label>
                <input 
                  type="number" 
                  value={formData.currentAmount}
                  onChange={e => setFormData({...formData, currentAmount: e.target.value})}
                  min="0"
                  className="w-full px-4 py-3 bg-slate-50 border-0 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-indigo-600 rounded-xl transition-all font-mono"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Tenggat Waktu</label>
                <input 
                  type="date" 
                  value={formData.deadline}
                  onChange={e => setFormData({...formData, deadline: e.target.value})}
                  required
                  className="w-full px-4 py-3 bg-slate-50 border-0 text-slate-900 ring-1 ring-inset ring-slate-200 focus:ring-2 focus:ring-inset focus:ring-indigo-600 rounded-xl transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Warna Card</label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map(color => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({...formData, color})}
                      className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${formData.color === color ? 'border-indigo-600 scale-110 shadow-sm' : 'border-transparent'}`}
                    >
                      <div className={`w-8 h-8 rounded-full ${color.split(' ')[0]}`}></div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Ikon</label>
                <div className="w-full max-h-40 overflow-y-auto bg-slate-50 rounded-xl p-3 grid grid-cols-5 gap-2 border border-slate-200">
                  {Object.keys(IconMap).map(iconName => {
                    const IconComp = IconMap[iconName];
                    return (
                      <button
                        key={iconName}
                        type="button"
                        onClick={() => setFormData({...formData, icon: iconName})}
                        className={`aspect-square rounded-xl flex items-center justify-center transition-colors ${formData.icon === iconName ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-500 hover:bg-slate-100 border border-slate-200'}`}
                      >
                        <IconComp className="w-5 h-5" />
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="pt-4 mt-auto">
                <button type="submit" className="w-full py-3.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200">
                  {isEditOpen ? 'Simpan Perubahan' : 'Buat Target Tabungan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* DELETE CONFIRM MODAL */}
      {deleteConfirmGoal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-sm overflow-hidden p-6 text-center">
            <div className="w-16 h-16 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4 text-rose-600">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-xl text-slate-800 mb-2">Hapus Target?</h3>
            <p className="text-slate-500 mb-6">Yakin ingin menghapus target tabungan ini? Data tidak dapat dikembalikan.</p>
            <div className="flex gap-3">
              <button 
                onClick={cancelDeleteGoal}
                className="flex-1 py-3 px-4 rounded-xl font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              >
                Batal
              </button>
              <button 
                onClick={confirmDeleteGoal}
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
