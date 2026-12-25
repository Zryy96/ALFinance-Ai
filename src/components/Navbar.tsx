import React, { useState, useEffect, useRef } from 'react';
import { Menu, LogIn, LogOut, TrendingUp } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface NavbarProps {
  toggleSidebar: () => void;
  onLogoClick?: () => void;
}

export default function Navbar({ toggleSidebar, onLogoClick }: NavbarProps) {
  const { user, loginWithGoogle, logout } = useAuth();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  
  return (
    <nav className="fixed top-0 left-0 right-0 h-[72px] bg-white border-b border-slate-100 shadow-sm z-50 flex items-center justify-between px-4 lg:px-8">
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="p-2 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-100"
        >
          <Menu className="w-6 h-6" />
        </button>
        <div 
          onClick={onLogoClick}
          className="flex items-center gap-2 ml-2 cursor-pointer select-none group"
          title="Ke Halaman Landing"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-indigo-600 rounded-xl flex items-center justify-center relative overflow-hidden shadow-lg shadow-indigo-200 transition-transform group-hover:scale-105 active:scale-95">
            <div className="absolute inset-0 bg-white/20 rotate-45 transform origin-top-left"></div>
            <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <span className="text-xl sm:text-2xl font-black tracking-tight text-indigo-950 group-hover:text-indigo-600 transition-colors">Alfinance</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {user ? (
          <div 
            ref={dropdownRef}
            onClick={() => setIsProfileOpen(!isProfileOpen)}
            className="flex items-center gap-2 relative cursor-pointer select-none"
          >
             <div className="w-10 h-10 rounded-full bg-indigo-100 border border-indigo-200 overflow-hidden hover:scale-105 transition-transform">
               <img src={user.photoURL || `https://api.dicebear.com/9.x/notionists/svg?seed=${user.email}&backgroundColor=e0e7ff`} alt="User" referrerPolicy="no-referrer" />
             </div>
             <div className="hidden md:block">
               <p className="text-sm font-bold text-slate-800 hover:text-indigo-600 transition-colors">{user.displayName || user.email?.split('@')[0]}</p>
             </div>
             {isProfileOpen && (
               <div 
                 className="absolute top-full right-0 mt-3 w-48 bg-white border border-slate-150 rounded-2xl shadow-xl shadow-slate-200/60 overflow-hidden z-[60] animate-in fade-in slide-in-from-top-2 duration-200"
                 onClick={(e) => e.stopPropagation()}
               >
                 <button 
                   onClick={() => {
                     setIsProfileOpen(false);
                     logout();
                   }} 
                   className="flex items-center gap-2 w-full px-4 py-3.5 text-sm font-semibold text-rose-600 hover:bg-rose-50/50 transition-colors text-left"
                 >
                   <LogOut className="w-4 h-4" /> Keluar
                 </button>
               </div>
             )}
          </div>
        ) : (
          <button onClick={loginWithGoogle} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200">
            <LogIn className="w-4 h-4" />
            <span>Masuk</span>
          </button>
        )}
      </div>
    </nav>
  );
}
