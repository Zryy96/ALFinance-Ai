import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import Sidebar from './components/Sidebar';
import Transactions from './components/Transactions';
import Navbar from './components/Navbar';
import Categories from './components/Categories';
import MonthlyBalance from './components/MonthlyBalance';
import SavingsGoals from './components/SavingsGoals';
import AIAdvisor from './components/AIAdvisor';
import Budgeting from './components/Budgeting';
import About from './components/About';
import LandingPage from './components/LandingPage';
import AuthPage from './components/AuthPage';
import ActivityLogs from './components/ActivityLogs';
import { useAuth } from './contexts/AuthContext';
import { auth } from './lib/firebase';
import { Sparkles, ShieldAlert, LogOut } from 'lucide-react';

export default function App() {
  const { user, logout } = useAuth();
  const isDemoMode = user?.isAnonymous === true;
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showAuthPage, setShowAuthPage] = useState(false);

  // Close sidebar by default on smaller screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    
    // Initial check
    handleResize();
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Show premium landing page if user is not logged in / authenticated
  if (!user) {
    if (showAuthPage) return <AuthPage onBack={() => setShowAuthPage(false)} />;
    return <LandingPage onGoToAuth={() => setShowAuthPage(true)} />;
  }

  if (activeTab === 'landing') {
    return <LandingPage onGoToAuth={() => {}} onGoToDashboard={() => setActiveTab('dashboard')} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 flex flex-col">
      <Navbar toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} onLogoClick={() => setActiveTab('landing')} />
      
      <div className="flex flex-1 pt-[72px]">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
        
        <main className={`flex-1 min-w-0 w-full transition-all duration-300 ease-in-out ${isSidebarOpen ? 'lg:ml-72' : 'ml-0'}`}>
          <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto h-full overflow-x-hidden relative">
            
            {/* 3. ROUTE GUARD & FEATURE BLOCKER */}
            {['settings', 'profile', 'export'].includes(activeTab) && isDemoMode ? (
              <div className="bg-amber-50 border border-amber-200 rounded-3xl p-8 text-center shadow-sm animate-in fade-in max-w-lg mx-auto mt-10">
                <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-6 text-amber-600">
                  <ShieldAlert className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-amber-900 mb-3">Akses Terbatas</h3>
                <p className="text-amber-700/80 mb-6 text-sm leading-relaxed">
                  Anda sedang menggunakan Mode Demo. Fitur Pengaturan, Profil, dan Ekspor Data dinonaktifkan di area ini. Daftar akun gratis sekarang untuk membuka semua fitur!
                </p>
                <button 
                  onClick={async () => {
                    await auth.signOut();
                    window.location.reload();
                  }}
                  className="bg-amber-500 hover:bg-amber-600 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-md shadow-amber-200 flex flex-row items-center justify-center gap-2 mx-auto"
                >
                  <LogOut className="w-4 h-4" /> Daftar Sekarang
                </button>
              </div>
            ) : (
              <>
                {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
                {activeTab === 'ai_advisor' && <AIAdvisor />}
                {activeTab === 'transaksi' && <Transactions />}
                {activeTab === 'goals' && <SavingsGoals />}
                {activeTab === 'kategori' && <Categories />}
                {activeTab === 'monthly_balance' && <MonthlyBalance />}
                {activeTab === 'budgeting' && <Budgeting />}
                {activeTab === 'logs' && <ActivityLogs />}
                {activeTab === 'about' && <About />}
              </>
            )}
          </div>
        </main>
      </div>

      {/* 4. VISUAL DEMO INDICATOR (Floating Badge) */}
      {isDemoMode && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-500">
          <div className="bg-amber-500/10 backdrop-blur-md border border-amber-300 text-amber-700 px-5 py-2.5 rounded-full shadow-lg shadow-amber-500/10 flex items-center gap-2 outline outline-2 outline-white cursor-help group">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
            </span>
            <span className="text-sm font-bold tracking-tight pr-1">Mode Demo Terbuka 🚀</span>
          </div>
        </div>
      )}
    </div>
  );
}
