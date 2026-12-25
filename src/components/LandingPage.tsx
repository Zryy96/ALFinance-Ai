import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Wallet, 
  ShieldAlert, 
  Sparkles, 
  ArrowUpRight, 
  ArrowDownRight, 
  Target, 
  ChevronRight, 
  TrendingUp,
  X,
  Menu,
  CheckCircle2,
  Calendar,
  Activity,
  Loader2,
  Clock,
  Heart
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function LandingPage({ 
  onGoToAuth,
  onGoToDashboard
}: { 
  onGoToAuth: () => void;
  onGoToDashboard?: () => void;
}) {
  const { user, loginAsDemo } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFAQ, setActiveFAQ] = useState<number | null>(null);
  const [isDemoLoading, setIsDemoLoading] = useState(false);

  const handleDemoLogin = async () => {
    setIsDemoLoading(true);
    try {
      await loginAsDemo();
    } finally {
      setIsDemoLoading(false);
    }
  };

  // Smooth scroll helper
  const scrollToId = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const faqs = [
    {
      q: "Bagaimana cara kerja Smart Budgeting di Alfinance?",
      a: "Smart Budgeting secara cerdas menghubungkan anggaran yang Anda buat dengan kategori pengeluaran transaksi Anda. Ketika Anda mencatatkan pengeluaran baru, sistem secara real-time memperbarui grafik sisa budget Anda dengan visualisasi berkode warna (Hijau, Kuning, Merah) untuk menghindari pemborosan."
    },
    {
      q: "Apakah data keuangan saya aman di Alfinance?",
      a: "Sangat aman. Alfinance memanfaatkan sistem infrastruktur Firebase Authentication dan Firestore Database dari Google yang tersertifikasi tangguh dan terenkripsi, memastikan hanya Anda yang memiliki hak akses mutlak penuh atas data transaksi Anda."
    },
    {
      q: "Dapatkah saya berkonsultasi sepuasnya dengan AI Advisor?",
      a: "Tentu saja! Fitur AI Advisor kami didukung oleh model AI tercanggih Gemini dari Google. Fitur ini bersifat eksklusif dan gratis digunakan untuk menganalisa kebiasaan keuangan, memberikan saran hemat, perencanaan investasi, hingga tips optimasi cashflow Anda secara instan."
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 overflow-x-hidden">
      
      {/* 1. NAVIGATION BAR (Header) */}
      <header className="fixed top-0 left-0 right-0 h-[76px] bg-white/80 backdrop-blur-md border-b border-slate-100 z-50 transition-all">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center relative overflow-hidden shadow-md shadow-indigo-200">
              <div className="absolute inset-0 bg-white/20 rotate-45 transform origin-top-left"></div>
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black tracking-tight text-indigo-950">Alfinance</span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <button onClick={() => scrollToId('fitur')} className="hover:text-indigo-600 transition-colors">Fitur Utama</button>
            <button onClick={() => scrollToId('tentang')} className="hover:text-indigo-600 transition-colors">Tentang Kami</button>
            <button onClick={() => scrollToId('faq')} className="hover:text-indigo-600 transition-colors">Panduan & FAQ</button>
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center gap-2 lg:gap-4">
            {user ? (
              <>
                <div className="flex items-center gap-2.5 bg-indigo-50 border border-indigo-100/50 px-3.5 py-1.5 rounded-xl">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 border border-indigo-200 overflow-hidden flex-shrink-0">
                    <img 
                      src={user.photoURL || `https://api.dicebear.com/9.x/notionists/svg?seed=${user.email}&backgroundColor=e0e7ff`} 
                      alt="User avatar" 
                      referrerPolicy="no-referrer" 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  <span className="text-sm font-extrabold text-indigo-950 truncate max-w-[140px]">
                    {user.displayName || user.email?.split('@')[0]}
                  </span>
                </div>
                <button
                  onClick={onGoToDashboard}
                  className="text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl shadow-sm hover:shadow-md hover:shadow-indigo-100 transition-all active:scale-[0.98] cursor-pointer"
                >
                  Ke Dashboard
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={handleDemoLogin}
                  disabled={isDemoLoading}
                  className="flex items-center justify-center gap-2 text-sm font-bold text-indigo-700 hover:bg-indigo-50 border border-indigo-100 hover:border-indigo-200 px-4 py-2 rounded-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isDemoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  Coba Demo
                </button>
                <button 
                  onClick={onGoToAuth} 
                  className="text-sm font-bold text-slate-600 hover:text-indigo-600 px-4 py-2 rounded-xl transition-all"
                >
                  Masuk
                </button>
                <button 
                  onClick={onGoToAuth} 
                  className="text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl shadow-sm hover:shadow-md hover:shadow-indigo-100 transition-all active:scale-[0.98]"
                >
                  Mulai Gratis
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
            className="md:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm md:hidden" onClick={() => setMobileMenuOpen(false)}>
          <div className="absolute right-0 top-0 bottom-0 w-[280px] bg-white p-6 shadow-2xl flex flex-col justify-between" onClick={e => e.stopPropagation()}>
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <span className="font-extrabold text-indigo-950 text-lg">Menu Navigasi</span>
                <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400 p-1 hover:bg-slate-50 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-col gap-4 text-sm font-bold text-slate-700">
                <button onClick={() => scrollToId('fitur')} className="text-left py-2 hover:text-indigo-600 transition-colors">Fitur Utama</button>
                <button onClick={() => scrollToId('tentang')} className="text-left py-2 hover:text-indigo-600 transition-colors">Tentang Kami</button>
                <button onClick={() => scrollToId('faq')} className="text-left py-2 hover:text-indigo-600 transition-colors">Panduan & FAQ</button>
              </div>
            </div>
            <div className="flex flex-col gap-3 pt-6 border-t border-slate-100">
              {user ? (
                <>
                  <div className="flex items-center gap-3 bg-slate-50 border border-slate-100 p-3 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 border border-indigo-200 overflow-hidden flex-shrink-0">
                      <img 
                        src={user.photoURL || `https://api.dicebear.com/9.x/notionists/svg?seed=${user.email}&backgroundColor=e0e7ff`} 
                        alt="User avatar" 
                        referrerPolicy="no-referrer" 
                        className="w-full h-full object-cover" 
                      />
                    </div>
                    <div className="text-left overflow-hidden">
                      <p className="text-sm font-extrabold text-slate-800 truncate">{user.displayName || user.email?.split('@')[0]}</p>
                      <p className="text-xs text-indigo-600 font-semibold">Tersambung</p>
                    </div>
                  </div>
                  <button 
                    onClick={onGoToDashboard} 
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-center text-sm shadow-md shadow-indigo-100 transition-all cursor-pointer"
                  >
                    Ke Dashboard Finansial
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={handleDemoLogin} 
                    disabled={isDemoLoading}
                    className="flex items-center justify-center gap-2 w-full py-3 text-indigo-700 hover:bg-indigo-50 border border-indigo-100 bg-white font-bold rounded-xl text-center text-sm transition-all shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isDemoLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                    Coba Demo App
                  </button>
                  <button 
                    onClick={onGoToAuth} 
                    className="w-full py-3 text-slate-600 hover:bg-slate-50 font-bold rounded-xl text-center text-sm transition-all"
                  >
                    Masuk ke Akun
                  </button>
                  <button 
                    onClick={onGoToAuth} 
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-center text-sm shadow-md shadow-indigo-100 transition-all"
                  >
                    Mulai Gratis
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. HERO SECTION */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col items-center text-center overflow-hidden rounded-3xl mt-2">
        {/* Animated Background Orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
          <div className="absolute -top-10 -left-10 w-80 h-80 bg-indigo-200/20 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute top-1/4 -right-20 w-96 h-96 bg-purple-100/25 rounded-full blur-3xl animate-float-1"></div>
          <div className="absolute bottom-10 left-1/4 w-72 h-72 bg-blue-100/30 rounded-full blur-3xl animate-float-2"></div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold mb-6 opacity-0 animate-fade-in-down">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" /> 
          <span>Sistem Pencatatan Finansial Tercanggih 2026</span>
        </div>
        
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 max-w-4xl leading-[1.1] opacity-0 animate-fade-in-up" style={{ animationDelay: '150ms' }}>
          Kelola Keuangan Pribadi dengan <span className="text-indigo-600">Lebih Tenang</span> dan Terukur
        </h1>
        
        <p className="mt-6 text-base sm:text-lg lg:text-xl text-slate-500 max-w-3xl leading-relaxed opacity-0 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
          Alfinance membantu Anda mencatat transaksi harian, menjaga batas anggaran, dan mendapatkan analisis finansial cerdas secara instan dalam satu dashboard tanpa ribet.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-4 items-center justify-center opacity-0 animate-fade-in-up" style={{ animationDelay: '450ms' }}>
          {user ? (
            <button 
              onClick={onGoToDashboard} 
              className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 transition-all active:scale-95 group cursor-pointer"
            >
              Kembali ke Dashboard Anda
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          ) : (
            <>
              <button 
                onClick={onGoToAuth} 
                className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-200 flex items-center justify-center gap-2 transition-all active:scale-95 group"
              >
                Mulai Sekarang 
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={handleDemoLogin} 
                disabled={isDemoLoading}
                className="w-full sm:w-auto px-8 py-4 bg-white border border-indigo-200 hover:bg-indigo-50 text-indigo-700 font-bold rounded-2xl flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isDemoLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                Coba Demo
              </button>
            </>
          )}
          <button 
            onClick={() => scrollToId('fitur')} 
            className="w-full sm:w-auto px-6 py-4 bg-transparent text-slate-500 hover:text-slate-700 font-bold rounded-2xl flex items-center justify-center gap-2 transition-all"
          >
            Pelajari Fitur
          </button>
        </div>

        {/* Dynamic & Pure Visual Dashboard Mockup */}
        <div id="demo-mockup" className="mt-16 w-full max-w-5xl rounded-3xl bg-white border border-slate-200/80 shadow-[0_25px_60px_-15px_rgba(99,102,241,0.12)] p-4 sm:p-6 lg:p-8 relative overflow-hidden transition-all hover:scale-[1.005] opacity-0 animate-fade-in-up" style={{ animationDelay: '600ms' }}>
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600"></div>
          
          {/* Header Mockup */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4 text-left">
            <div>
              <div className="flex items-center gap-2 text-xs text-indigo-600 font-bold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span> 
                <span>Demo Interface Alfinance</span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-1">Dashboard Finansial Anda</h3>
            </div>
            <div className="flex gap-2">
              <span className="px-3 py-1.5 bg-slate-50 text-slate-500 rounded-xl text-xs font-bold border border-slate-100 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> 27 Mei 2026
              </span>
              <span className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-bold border border-indigo-100">
                Akun Utama
              </span>
            </div>
          </div>

          {/* Cards Stats Mockup */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-6 text-left">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100/50 flex flex-col gap-1">
              <span className="text-[11px] text-slate-400 font-bold tracking-wider uppercase">Total Saldo saat ini</span>
              <span className="text-lg font-black text-indigo-950 font-mono">Rp42.850.000</span>
              <span className="text-[10.5px] text-emerald-600 font-semibold flex items-center gap-0.5 mt-1">
                <TrendingUp className="w-3 h-3 inline" /> +12% dibanding bulan lalu
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50/40 border border-emerald-100/40 flex flex-col gap-1">
              <span className="text-[11px] text-emerald-700/80 font-bold tracking-wider uppercase">Pemasukan Bulan Ini</span>
              <span className="text-lg font-black text-emerald-700 font-mono">Rp15.200.000</span>
              <span className="text-[10.5px] text-emerald-600 font-medium mt-1">
                Gaji bulanan & Bonus investasi
              </span>
            </div>
            <div className="p-4 rounded-2xl bg-rose-50/40 border border-rose-100/40 flex flex-col gap-1">
              <span className="text-[11px] text-rose-700/80 font-bold tracking-wider uppercase">Pengeluaran Bulan Ini</span>
              <span className="text-lg font-black text-rose-700 font-mono">Rp5.350.000</span>
              <span className="text-[10.5px] text-slate-500 font-medium mt-1">
                35% digunakan untuk Kebutuhan
              </span>
            </div>
          </div>

          {/* Content Mini Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left">
            <div className="lg:col-span-7 space-y-4">
              <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest">Riwayat Transaksi Terkini</h4>
              <div className="space-y-2.5">
                {[
                  { desc: 'Gaji Kantor Tokopedia', cat: 'Gaji', amount: '+Rp12.000.000', type: 'income', bg: 'bg-emerald-50 text-emerald-600' },
                  { desc: 'Makan Steak & Coffee Sore', cat: 'Kuliner', amount: '-Rp320.000', type: 'expense', bg: 'bg-rose-50 text-rose-600' },
                  { desc: 'Bensin & Service Motor', cat: 'Transportasi', amount: '-Rp180.000', type: 'expense', bg: 'bg-indigo-50 text-indigo-600' }
                ].map((item, id) => (
                  <div key={id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-white hover:bg-slate-50 transition-all">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 font-bold text-xs ${item.bg}`}>
                        ●
                      </div>
                      <div className="overflow-hidden">
                        <h5 className="text-xs font-bold text-slate-800 truncate">{item.desc}</h5>
                        <p className="text-[10px] text-slate-400 font-semibold">{item.cat} &bull; Hari ini</p>
                      </div>
                    </div>
                    <span className={`text-xs font-black font-mono ${item.type === 'income' ? 'text-emerald-600' : 'text-slate-800'}`}>
                      {item.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest font-sans">Ringkasan Budget Bulanan</h4>
              <div className="p-4 bg-slate-50 border border-slate-100/50 rounded-2xl space-y-3">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Makanan & Minuman</span>
                    <span className="font-mono text-slate-900">72%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-2 rounded-full" style={{ width: '72%' }}></div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Liburan & Hiburan</span>
                    <span className="font-mono text-slate-900">22%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '22%' }}></div>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Tagihan Bulanan</span>
                    <span className="font-mono text-rose-600">95% (Hampir Habis)</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div className="bg-rose-500 h-2 rounded-full" style={{ width: '95%' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURES SECTION (Informasi Sesuai Fitur Asli Aplikasi) */}
      <section id="fitur" className="py-24 bg-white border-y border-slate-100 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <h2 className="text-xs font-extrabold text-indigo-600 tracking-widest uppercase">Solusi All-in-One</h2>
            <h3 className="text-3xl sm:text-4xl font-black text-slate-900 mt-2">
              Satu Aplikasi untuk Semua Kebutuhan Finansial Anda
            </h3>
            <p className="text-slate-500 text-sm sm:text-base mt-4 leading-relaxed">
              Selamat tinggal catatan manual yang berantakan. Alfinance menyediakan ekosistem terpadu untuk menata keuangan pribadi secara profesional secara otomatis.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Card 1 */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="p-6 sm:p-8 bg-slate-50 border border-slate-100 hover:border-indigo-100 rounded-3xl shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center p-2.5 text-indigo-600 shadow-sm border border-slate-100 mb-6 group-hover:scale-110 transition-transform">
                  <LayoutDashboard className="w-full h-full" />
                </div>
                <h4 className="text-lg font-extrabold text-slate-950 mb-2">Dashboard Ringkasan Elegan</h4>
                <p className="text-slate-500 text-sm leading-relaxed mb-4">
                  Pantau total saldo saat ini, jumlah pemasukan/pengeluaran bulanan, grafik harian aktivitas transaksi Anda, serta tren mingguan yang bersih dan mudah ditafsirkan dalam sekejap mata.
                </p>
              </div>
              <div className="pt-2">
                <span className="text-xs font-extrabold text-indigo-600 flex items-center gap-1">
                  Selalu Real-time <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                </span>
              </div>
            </motion.div>

            {/* Card 2 */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="p-6 sm:p-8 bg-slate-50 border border-slate-100 hover:border-indigo-100 rounded-3xl shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center p-2.5 text-violet-600 shadow-sm border border-slate-100 mb-6 group-hover:scale-110 transition-transform">
                  <Wallet className="w-full h-full" />
                </div>
                <h4 className="text-lg font-extrabold text-slate-950 mb-2">Pencatatan Transaksi Kilat</h4>
                <p className="text-slate-500 text-sm leading-relaxed mb-4">
                  Catat pemasukan dan pengeluaran harian kapan saja secara kilat. Tautkan catatan dengan lampiran tanggal dan catatan kustom khusus, ditambah kemampuan ekspor dan impor data CSV.
                </p>
              </div>
              <div className="pt-2">
                <span className="text-xs font-extrabold text-indigo-600 flex items-center gap-1">
                  Format Standar CSV Terdukung <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                </span>
              </div>
            </motion.div>

            {/* Card 3 */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="p-6 sm:p-8 bg-slate-50 border border-slate-100 hover:border-indigo-100 rounded-3xl shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center p-2.5 text-amber-600 shadow-sm border border-slate-100 mb-6 group-hover:scale-110 transition-transform">
                  <ShieldAlert className="w-full h-full" />
                </div>
                <h4 className="text-lg font-extrabold text-slate-950 mb-2">Smart Budgeting & Overspending Alert</h4>
                <p className="text-slate-500 text-sm leading-relaxed mb-4">
                  Atur batas maksimal anggaran per kategori kustom Anda. Aplikasi akan mendeteksi pengeluaran kategori terkait dan otomatis memberikan indikator progres warna dinamis untuk menghentikan pemborosan.
                </p>
              </div>
              <div className="pt-2">
                <span className="text-xs font-extrabold text-indigo-600 flex items-center gap-1">
                  Visualisasi Akurat & Responsif <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                </span>
              </div>
            </motion.div>

            {/* Card 4 */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="p-6 sm:p-8 bg-slate-50 border border-slate-100 hover:border-indigo-100 rounded-3xl shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center p-2.5 text-emerald-600 shadow-sm border border-slate-100 mb-6 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-full h-full" />
                </div>
                <h4 className="text-lg font-extrabold text-slate-950 mb-2 font-sans flex items-center gap-2">
                  <span>AI Financial Advisor (Eksklusif)</span>
                  <span className="bg-amber-500 text-white font-black text-[9px] uppercase px-1.5 py-0.5 rounded tracking-widest shadow-sm">AI PRO</span>
                </h4>
                <p className="text-slate-500 text-sm leading-relaxed mb-4">
                  Konsultan keuangan pribadi bertenaga Gemini AI yang eksklusif siap melayani Anda. Evaluasi kebiasaan belanja, tanyakan strategi alokasi tabungan terbaik, seketika lewat chat interaktif.
                </p>
              </div>
              <div className="pt-2">
                <span className="text-xs font-extrabold text-indigo-600 flex items-center gap-1">
                  Ditenagai Google Gemini AI <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                </span>
              </div>
            </motion.div>

            {/* Card 5 - Audit Trail / Activity Log */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="p-6 sm:p-8 bg-slate-50 border border-slate-100 hover:border-indigo-100 rounded-3xl shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center p-2.5 text-rose-600 shadow-sm border border-slate-100 mb-6 group-hover:scale-110 transition-transform">
                  <Clock className="w-full h-full" />
                </div>
                <h4 className="text-lg font-extrabold text-slate-950 mb-2 font-sans flex items-center gap-2">
                  <span>Audit Trail & Activity Log</span>
                  <span className="bg-rose-500 text-white font-black text-[9px] uppercase px-1.5 py-0.5 rounded tracking-widest shadow-sm">AMAN</span>
                </h4>
                <p className="text-slate-500 text-sm leading-relaxed mb-4">
                  Sistem keamanan log aktivitas anti-manipulasi yang mencatat setiap aksi TAMBAH, EDIT, dan HAPUS data keuangan secara transparan. Database dilindungi penuh oleh aturan RLS anti-manipulasi demi keaslian data.
                </p>
              </div>
              <div className="pt-2">
                <span className="text-xs font-extrabold text-indigo-600 flex items-center gap-1">
                  Log Transparan & Anti-Manipulasi <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                </span>
              </div>
            </motion.div>

            {/* Card 6 - Target Tabungan */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="p-6 sm:p-8 bg-slate-50 border border-slate-100 hover:border-indigo-100 rounded-3xl shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center p-2.5 text-indigo-600 shadow-sm border border-slate-100 mb-6 group-hover:scale-110 transition-transform">
                  <Target className="w-full h-full" />
                </div>
                <h4 className="text-lg font-extrabold text-slate-950 mb-2">Target Tabungan Impian</h4>
                <p className="text-slate-500 text-sm leading-relaxed mb-4">
                  Rencanakan impian masa depan Anda dengan melacak target tabungan secara terukur. Pantau sisa dana yang dikumpulkan, tenggat waktu, serta persentase pencapaian dengan visual yang interaktif.
                </p>
              </div>
              <div className="pt-2">
                <span className="text-xs font-extrabold text-indigo-600 flex items-center gap-1">
                  Pengumpulan Dana Terukur <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                </span>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* 4. ABOUT SECTION (TENTANG KAMI) */}
      <section id="tentang" className="py-24 bg-slate-50 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <motion.div 
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-6 space-y-6 text-left"
            >
              <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-widest">Tentang Alfinance</span>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
                Ucapkan Selamat Tinggal pada Kebingungan Finansial Anda
              </h3>
              <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
                Diinisiasi oleh platform modern kami, Alfinance dibuat secara tulus demi menghadirkan solusi pembantu perbaikan finansial yang nyata, ringan, namun berdaya guna tinggi. 
              </p>
              <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
                Aplikasi ini menyelaraskan kemudahan mencatat manual dengan otomatisasi database cloud demi memastikan pengalaman mengendalikan uang harian Anda jadi lebih menyenangkan dan akurat secara gratis.
              </p>
              <div className="pt-4 flex flex-wrap gap-x-6 gap-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  <span className="text-xs font-bold text-slate-700">Infrastruktur Google Firebase</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  <span className="text-xs font-bold text-slate-700">Analisa Cerdas Gemini AI</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  <span className="text-xs font-bold text-slate-700">Optimasi Hemat Anggaran</span>
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="lg:col-span-6"
            >
              <div className="relative p-6 sm:p-10 bg-gradient-to-br from-indigo-900 to-indigo-950 text-white rounded-3xl overflow-hidden shadow-xl border border-indigo-900/40 text-left">
                <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-indigo-300 via-transparent to-transparent"></div>
                <div className="relative z-10 space-y-6">
                  <div className="inline-flex py-1.5 px-3 bg-indigo-800/60 border border-indigo-700 rounded-full text-[11px] font-bold text-indigo-200">
                    Kredo Kami &bull; Alfinance 2026
                  </div>
                  <blockquote className="text-lg font-medium italic text-indigo-100 leading-relaxed">
                    &ldquo;Kontrol penuh atas uang Anda bukan tentang membatasi kesenangan Anda, tetapi tentang mengamankan kebebasan masa depan Anda.&rdquo;
                  </blockquote>
                  <div className="border-t border-indigo-800/40 pt-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-extrabold text-white">Tim Alfinance</p>
                      <p className="text-xs text-indigo-300 font-semibold mt-0.5">Developer Team</p>
                    </div>
                    <div className="px-3.5 py-1 bg-white/10 rounded-full border border-white/10 font-mono text-[10px] text-indigo-200">
                      Visi FinTech 2026
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* 5. FAQ SECTION */}
      <section id="faq" className="py-24 bg-white border-t border-slate-100 overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
            className="text-center mb-16"
          >
            <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-widest">Pusat Informasi</span>
            <h3 className="text-3xl font-black text-slate-900 mt-2">
              Panduan & FAQ Penggunaan
            </h3>
            <p className="text-slate-500 text-sm mt-3 leading-relaxed">
              Mungkin ada hal yang ingin Anda tanyakan seputar sistem dan fitur eksklusif Alfinance.
            </p>
          </motion.div>

          <div className="space-y-4 text-left">
            {faqs.map((faq, index) => {
              const isOpen = activeFAQ === index;
              return (
                <motion.div 
                  key={index} 
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="border border-slate-100 bg-slate-50/50 rounded-2xl transition-all"
                >
                  <button 
                    onClick={() => setActiveFAQ(isOpen ? null : index)}
                    className="w-full flex items-center justify-between p-5 text-left font-bold text-slate-800 text-sm sm:text-base outline-none hover:text-indigo-600 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <span className="ml-4 font-normal text-slate-400 text-xl">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="px-5 pb-5 pt-1 text-slate-500 text-xs sm:text-sm leading-relaxed border-t border-slate-100/50"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. CALL TO ACTION CONTAINER */}
      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 40 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-indigo-800 text-white p-8 sm:p-12 lg:p-16 text-center shadow-xl shadow-indigo-100/50"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent pointer-events-none"></div>
          
          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            <h3 className="text-2xl sm:text-3.5xl lg:text-4xl font-extrabold tracking-tight">
              Siap Meraih Kebebasan Finansial?
            </h3>
            <p className="text-indigo-100 text-sm sm:text-base leading-relaxed">
              Mulailah menggunakan asisten keuangan pintar, sistem Smart Budgeting interaktif, serta evaluasi berbasis kecerdasan AI untuk mengendalikan keuangan Anda mulai hari ini juga.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              {user ? (
                <button 
                  onClick={onGoToDashboard} 
                  className="inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-white text-indigo-700 hover:bg-slate-50 font-extrabold rounded-2xl shadow-md transition-all hover:scale-105 active:scale-95 w-full sm:w-auto cursor-pointer"
                >
                  Buka Dashboard Utama <ChevronRight className="w-5 h-5 animate-pulse" />
                </button>
              ) : (
                <>
                  <button 
                    onClick={onGoToAuth} 
                    className="inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-white text-indigo-700 hover:bg-slate-50 font-extrabold rounded-2xl shadow-md transition-all hover:scale-105 active:scale-95 w-full sm:w-auto"
                  >
                    Mulai Gunakan Alfinance <ChevronRight className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={handleDemoLogin} 
                    disabled={isDemoLoading}
                    className="inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-indigo-500 hover:bg-indigo-400 text-white font-extrabold rounded-2xl shadow-md transition-all border border-indigo-400 hover:scale-105 active:scale-95 w-full sm:w-auto disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    {isDemoLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                    Coba Demo Tanpa Akun
                  </button>
                </>
              )}
            </div>
          </div>
        </motion.div>
      </section>

      {/* 7. FOOTER */}
      <footer className="py-12 border-t border-slate-200/80 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center relative overflow-hidden shadow-sm">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-indigo-950 text-sm">Alfinance</span>
          </div>

          <p className="text-xs text-slate-400 font-medium tracking-wider">
            &copy; 2026 Alfinance. Hak Cipta Dilindungi.
          </p>

          <div className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
            Dibuat oleh <strong className="text-slate-600 font-semibold">al azery</strong> dengan <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" />
          </div>
        </div>
      </footer>

    </div>
  );
}
