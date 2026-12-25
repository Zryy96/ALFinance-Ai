import React, { useState, useEffect } from 'react';
import { Sparkles, Send, Bot, User, CheckCircle2, AlertCircle, Info, ChevronRight, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Markdown from 'react-markdown';
import { subscribeToTransactions } from '../lib/db';
import { Transaction } from '../types';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
}

const PRESET_PROMPTS = [
  "Beri tips hemat",
  "Tolong analisis finansial/keuangan saya",
  "Berapa sisa anggaran saya?"
];

import { auth } from '../lib/firebase';

export default function AIAdvisor() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  const [showAIAdvisorTour, setShowAIAdvisorTour] = useState(false);

  const advisorTourKey = user ? `alfinance_tour_ai_advisor_completed_${user.uid}` : 'alfinance_tour_ai_advisor_completed';

  useEffect(() => {
    if (!user) return;
    const isCompleted = localStorage.getItem(advisorTourKey) === 'true';
    if (!isCompleted) {
      setShowAIAdvisorTour(true);
    }
  }, [user, advisorTourKey]);

  const handleCloseAIAdvisorTour = () => {
    if (!user) return;
    localStorage.setItem(advisorTourKey, 'true');
    setShowAIAdvisorTour(false);
  };

  useEffect(() => {
    if (user) {
      const unsub = subscribeToTransactions(user.uid, setTransactions);
      return () => unsub();
    }
  }, [user]);

  const [isAnalysisLoading, setIsAnalysisLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<{
    warning?: string;
    recommendation?: string;
    status?: string;
  } | null>(null);

  const isDemoMode = user?.isAnonymous === true;
  const [demoChatCount, setDemoChatCount] = useState(() => {
    return parseInt(sessionStorage.getItem('demoChatCount') || '0', 10);
  });
  const [showDemoLimitModal, setShowDemoLimitModal] = useState(false);

  const incrementDemoCount = () => {
    const newCount = demoChatCount + 1;
    setDemoChatCount(newCount);
    sessionStorage.setItem('demoChatCount', newCount.toString());
  };

  if (!user) {
    return (
      <div className="h-full flex items-center justify-center p-6">
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-8 max-w-md w-full text-center border border-slate-100 shadow-xl">
          <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6 text-indigo-600">
            <Lock className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-3">Akses Terbatas</h2>
          <p className="text-slate-500 mb-8">
            Silakan login terlebih dahulu untuk menggunakan AI Financial Advisor. Kami perlu mengakses dan menganalisis data transaksi Anda dengan aman.
          </p>
        </div>
      </div>
    );
  }

  const getFinancialContext = () => {
    if (transactions.length === 0) return "Belum ada data transaksi bulan ini.";
    
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const thisMonthTxs = transactions.filter(t => {
      // Date is stored as YYYY-MM-DD
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    if (thisMonthTxs.length === 0) return "Belum ada data transaksi bulan ini.";

    const totalIncome = thisMonthTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = thisMonthTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    
    const categoryExpenses = thisMonthTxs
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => {
        const catName = t.categoryName || 'Lainnya';
        acc[catName] = (acc[catName] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    return `
Data Keuangan Pengguna Bulan Ini:
- Total Pendapatan: Rp ${totalIncome.toLocaleString('id-ID')}
- Total Pengeluaran: Rp ${totalExpense.toLocaleString('id-ID')}
- Rincian Pengeluaran per Kategori:
${Object.entries(categoryExpenses).map(([cat, amt]) => `  - ${cat}: Rp ${amt.toLocaleString('id-ID')}`).join('\n')}
    `;
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    if (isDemoMode) {
      if (demoChatCount >= 2) {
        setShowDemoLimitModal(true);
        return;
      }
      incrementDemoCount();
    }

    const newUserMsg: ChatMessage = { id: Date.now().toString(), sender: 'user', text };
    
    const updatedMessages = [...messages, newUserMsg];
    setMessages(updatedMessages);
    setInputValue('');
    setIsChatLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          prompt: text,
          history: messages,
          financialContext: getFinancialContext()
        }),
      });

      if (!response.ok) {
        throw new Error('Gagal menghubungi AI');
      }

      const data = await response.json();
      
      const newAIMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: data.text || 'Maaf, saya tidak dapat memproses permintaan Anda saat ini.',
      };
      setMessages(prev => [...prev, newAIMsg]);
      
    } catch (error) {
      console.error(error);
      const newAIMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: 'Maaf, terjadi kesalahan pada server saat menghubungi AI.',
      };
      setMessages(prev => [...prev, newAIMsg]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleRunAnalysis = async () => {
    setIsAnalysisLoading(true);
    setAnalysisResult(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          financialContext: getFinancialContext()
        }),
      });

      if (!response.ok) {
        throw new Error('Gagal menganalisis');
      }

      const data = await response.json();
      setAnalysisResult({
        warning: data.warning || "Peringatan tidak tersedia.",
        recommendation: data.recommendation || "Rekomendasi tidak tersedia.",
        status: data.status || "Status tidak tersedia."
      });
    } catch (err) {
      console.error(err);
      setAnalysisResult({
        warning: "Gagal memuat analisis.",
        recommendation: "Coba lagi beberapa saat.",
        status: "Error"
      });
    } finally {
      setIsAnalysisLoading(false);
    }
  };

  return (
    <>
      {/* ONBOARDING TOUR FOR AI ADVISOR */}
      {showAIAdvisorTour && (
        <div className="mb-6 bg-gradient-to-r from-indigo-50/70 to-purple-50/70 border border-indigo-100 p-5 rounded-3xl shadow-sm flex items-start justify-between gap-4 animate-in fade-in slide-in-from-top-4 duration-350">
          <div className="flex gap-3">
            <div className="bg-indigo-600/10 p-2.5 rounded-2xl text-indigo-700 shrink-0">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="font-extrabold text-slate-900 text-sm">🤖 Panduan AI Advisor</h4>
              <p className="text-slate-600 text-[11px] sm:text-xs mt-1 max-w-2xl leading-relaxed font-semibold">
                Selamat datang di asisten obrolan keuangan Alfinance. Di sini Anda bisa menanyakan langsung tips hemat, melakukan analisis kondisi saldo/transaksi bulanan secara mendalam, serta menerima saran optimasi finansial secara cerdas.
              </p>
            </div>
          </div>
          <button 
            onClick={handleCloseAIAdvisorTour} 
            className="text-xs font-bold text-indigo-700 hover:text-indigo-900 bg-indigo-100 hover:bg-indigo-150 px-3 py-1.5 rounded-xl transition-all active:scale-95 whitespace-nowrap cursor-pointer"
          >
            Paham & Tutup
          </button>
        </div>
      )}

      <div className="h-full flex flex-col md:flex-row gap-6 p-1">
      
      {/* Kolom Kiri / Sidebar: Analisis Keuangan */}
      <div className="w-full md:w-1/3 flex flex-col gap-6">
        <div className="bg-gradient-to-br from-indigo-900 to-violet-950 rounded-3xl p-6 shadow-xl text-white relative overflow-hidden group">
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-white opacity-5 rounded-full blur-3xl group-hover:opacity-10 transition-opacity duration-700"></div>
          
          <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-indigo-300" />
            AI Financial Advisor
          </h2>
          <p className="text-indigo-200 text-sm mb-6">
            Dapatkan insight otomatis mengenai kondisi keuangan Anda bulan ini.
          </p>

          <button
            onClick={handleRunAnalysis}
            disabled={isAnalysisLoading}
            className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${
              isAnalysisLoading 
                ? 'bg-indigo-800/50 text-indigo-300 cursor-not-allowed' 
                : 'bg-white text-indigo-900 hover:bg-indigo-50 hover:scale-[1.02] active:scale-[0.98]'
            }`}
          >
            {isAnalysisLoading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5 text-indigo-300" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Menganalisis...
              </span>
            ) : (
              <>
                Mulai Analisis Bulan Ini
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>

          {/* Analysis Results Placeholder */}
          <div className={`mt-6 space-y-4 transition-all duration-500 ${analysisResult ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 hidden'}`}>
            {analysisResult && (
              <>
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-rose-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="text-sm font-semibold text-rose-200 mb-1">Peringatan</h4>
                      <p className="text-sm text-indigo-100">{analysisResult.warning}</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                  <div className="flex items-start gap-3">
                    <Info className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="text-sm font-semibold text-amber-200 mb-1">Rekomendasi</h4>
                      <p className="text-sm text-indigo-100">{analysisResult.recommendation}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="text-sm font-semibold text-emerald-200 mb-1">Status</h4>
                      <p className="text-sm text-indigo-100">{analysisResult.status}</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Kolom Kanan: Chat Interface */}
      <div className="w-full md:w-2/3 bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col overflow-hidden h-[600px] md:h-auto">
        
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-white z-10 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800">Tanya Alfinance AI</h3>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Online
              </div>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
          {messages.map((msg) => {
            const isAI = msg.sender === 'ai';
            return (
              <div key={msg.id} className={`flex items-start gap-4 ${isAI ? 'flex-row' : 'flex-row-reverse'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isAI ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-600'}`}>
                  {isAI ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
                </div>
                <div className={`px-5 py-3.5 rounded-2xl max-w-[80%] text-sm leading-relaxed ${
                  isAI 
                    ? 'bg-white border border-slate-100 text-slate-700 rounded-tl-sm shadow-sm' 
                    : 'bg-indigo-600 text-white rounded-tr-sm shadow-md'
                }`}>
                  {isAI ? (
                    <div className="prose prose-sm prose-slate max-w-none prose-p:leading-relaxed prose-pre:bg-slate-100 prose-pre:text-slate-800">
                      <Markdown>{msg.text}</Markdown>
                    </div>
                  ) : (
                    msg.text
                  )}
                </div>
              </div>
            );
          })}
          
          {isChatLoading && (
            <div className="flex items-start gap-4">
               <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="px-5 py-4 rounded-2xl bg-white border border-slate-100 rounded-tl-sm shadow-sm flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-300 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 rounded-full bg-indigo-300 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 rounded-full bg-indigo-300 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
            </div>
          )}
        </div>

        {/* Chat Input Area */}
        <div className="p-4 bg-white border-t border-slate-100">
          {/* Quick Prompts */}
          <div className="flex flex-wrap gap-2 mb-4">
            {PRESET_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => {
                  if (isDemoMode) {
                    handleSendMessage(prompt);
                  } else {
                    setInputValue(prompt);
                  }
                }}
                className="px-4 py-2 bg-slate-50 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-100 rounded-full text-xs font-medium text-slate-600 hover:text-indigo-600 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
          
          {/* Input Form */}
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputValue); }}
            className="flex items-center gap-3 relative"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={isDemoMode ? "Gunakan saran tombol di atas (Mode Demo)" : "Tanyakan sesuatu tentang keuangan Anda..."}
              disabled={isDemoMode || isChatLoading}
              className={`flex-1 max-w-full border border-slate-200 rounded-2xl px-5 py-4 text-sm outline-none transition-all ${
                isDemoMode 
                  ? 'bg-slate-100 cursor-not-allowed opacity-70' 
                  : 'bg-slate-50 focus:bg-white focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100'
              }`}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isChatLoading || isDemoMode}
              className={`p-4 rounded-2xl flex items-center justify-center transition-all ${
                (!inputValue.trim() || isChatLoading || isDemoMode)
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105 shadow-md active:scale-95'
              }`}
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>

      </div>

      {/* DEMO LIMIT MODAL */}
      {showDemoLimitModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[4px] z-[9999] flex items-center justify-center p-4">
          <div className="bg-white/80 backdrop-blur-md rounded-3xl p-8 max-w-md w-full shadow-2xl border border-white text-center">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <Sparkles className="w-8 h-8 text-amber-500" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">Batas Eksplorasi AI Tercapai 🚀</h3>
            <p className="text-slate-600 text-sm leading-relaxed mb-8">
              Wah, Anda sudah mencoba 2 kali! Yuk, Daftar Akun Gratis untuk menikmati Akses Tanpa Batas dan simpan semua histori chat ini.
            </p>
            <button
              onClick={async () => {
                await auth.signOut();
                window.location.reload();
              }}
              className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold rounded-xl shadow-lg transition-all"
            >
              Daftar Sekarang
            </button>
            <button
              onClick={() => setShowDemoLimitModal(false)}
              className="w-full py-3 mt-3 text-sm font-semibold text-slate-500 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Nanti Saja
            </button>
          </div>
        </div>
      )}
    </div>
    </>
  );
}
