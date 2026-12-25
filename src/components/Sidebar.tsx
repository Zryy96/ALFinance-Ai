import React from 'react';
import { useAuth } from '../contexts/AuthContext'; 
import {
  LayoutDashboard, 
  BarChart2, 
  ArrowRightLeft, 
  LogOut,
  Tags,
  Target,
  Sparkles,
  PieChart,
  Info,
  Clock
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function Sidebar({ activeTab, setActiveTab, isOpen, setIsOpen }: SidebarProps) {
  const { user, loginWithGoogle, logout } = useAuth();
  const navigation = [
    { name: 'Dashboard', id: 'dashboard', icon: LayoutDashboard },
    { name: 'AI Advisor', id: 'ai_advisor', icon: Sparkles },
    { name: 'Transaksi', id: 'transaksi', icon: ArrowRightLeft },
    { name: 'Smart Budgeting', id: 'budgeting', icon: PieChart },
    { name: 'Target Tabungan', id: 'goals', icon: Target },
    { name: 'Kategori', id: 'kategori', icon: Tags },
    { name: 'Monthly Balance', id: 'monthly_balance', icon: BarChart2 },
    { name: 'Activity Logs / Audit', id: 'logs', icon: Clock },
    { name: 'About Alfinance', id: 'about', icon: Info },
  ];

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-[72px] left-0 h-[calc(100vh-72px)] bg-white border-r border-slate-100 shadow-sm
        w-72 flex flex-col transition-transform duration-300 ease-in-out z-40
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isExclusive = item.id === 'ai_advisor';
            
            if (isExclusive) {
              return (
                <button
                  key={item.id}
                  id={`tour-btn-${item.id}`}
                  onClick={() => {
                    setActiveTab(item.id);
                    if (window.innerWidth < 1024) setIsOpen(false);
                  }}
                  className={`
                    w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all duration-300 text-sm font-bold outline-none border mb-2
                    ${isActive
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white border-transparent shadow-lg shadow-indigo-100'
                      : 'bg-gradient-to-r from-violet-50/70 via-indigo-50/40 to-indigo-50/70 text-indigo-950 border-indigo-100 hover:from-violet-100/60 hover:to-indigo-100/60 hover:scale-[1.02]'
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-violet-600 animate-pulse'}`} />
                    <span>{item.name}</span>
                  </div>
                  {!isActive && (
                    <span className="text-[9px] font-extrabold tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-white uppercase px-1.5 py-0.5 rounded-md shadow-sm">
                      PRO
                    </span>
                  )}
                </button>
              )
            }

            return (
              <button
                key={item.id}
                id={`tour-btn-${item.id}`}
                onClick={() => {
                  setActiveTab(item.id);
                  // Only close on mobile after click
                  if (window.innerWidth < 1024) setIsOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 text-sm font-medium outline-none
                  ${isActive 
                    ? 'bg-indigo-50 text-indigo-700 font-semibold' 
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }
                `}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                {item.name}
              </button>
            )
          })}
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-slate-100">
          {user ? (
            <div className="flex items-center justify-between px-4 py-3 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-100 border border-indigo-200 flex items-center justify-center overflow-hidden">
                   <img src={user.photoURL || `https://api.dicebear.com/9.x/notionists/svg?seed=${user.email}&backgroundColor=e0e7ff`} alt="User Avatar" className="w-full h-full object-cover" />
                </div>
                <div className="text-left overflow-hidden">
                  <p className="text-sm font-bold text-slate-800 truncate">{user.displayName || user.email?.split('@')[0]}</p>
                  <p className="text-xs text-slate-500">Premium Plan</p>
                </div>
              </div>
              <button onClick={logout} className="p-2 text-slate-400 hover:text-rose-600 rounded-xl transition-colors lg:opacity-0 group-hover:opacity-100 focus:opacity-100 flex-shrink-0">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button onClick={loginWithGoogle} className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-indigo-50 text-indigo-700 font-semibold hover:bg-indigo-100 transition-colors">
              <LogOut className="w-5 h-5 rotate-180" /> Masuk
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
