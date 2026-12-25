import React from 'react';
import { Info, Sparkles, LayoutDashboard, ArrowRightLeft, PieChart, Target, Tags, Heart, Award } from 'lucide-react';
// @ts-ignore
import certificateImg from '../assets/certificates/sertifikat.png';

export default function About() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="text-center md:text-left relative">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold mb-3">
          <Info className="w-4 h-4" /> Tentang Aplikasi
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">
          About Alfinance
        </h1>
        <p className="text-slate-500 text-base md:text-lg mt-2">
          Platform manajemen keuangan cerdas untuk mengendalikan, melacak, dan merencanakan masa depan finansial Anda.
        </p>

        {/* #JuaraVibeCoding Badge - small and in the absolute corner */}
        <div className="md:absolute md:top-2 md:right-0 mt-4 md:mt-0 flex justify-center md:block">
          <div className="inline-flex items-center bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white text-[11px] font-mono font-bold px-3.5 py-1 rounded-full shadow-md shadow-purple-500/20 select-none border border-pink-400/25 hover:scale-105 transition-transform duration-300">
            #JuaraVibeCoding
          </div>
        </div>
      </div>

      {/* Hero Visual Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white rounded-3xl p-6 md:p-10 shadow-xl border border-indigo-950/50">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 bg-[radial-gradient(circle_at_bottom_right,_var(--tw-gradient-stops))] from-indigo-300 via-transparent to-transparent pointer-events-none"></div>
        <div className="relative z-10 max-w-xl">
          <h2 className="text-xl md:text-2xl font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-indigo-400 animate-pulse" /> Solusi Keuangan Pintar
          </h2>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-6">
            Alfinance dirancang untuk meringankan pengelolaan keuangan modern. Mulai dari pencatatan instan, visualisasi analitik tren mingguan, sistem pengelolaan anggaran berbasis kategori (Smart Budgeting), hingga target tabungan interaktif, serta konsultasi keuangan modern berbasis kecerdasan buatan.
          </p>
          <div className="inline-flex items-center gap-2 font-mono text-xs text-indigo-200 bg-indigo-900/40 px-3.5 py-1.5 rounded-full border border-indigo-800/30">
            Dibuat secara tulus demi masa depan finansial Anda
          </div>
        </div>
      </div>

      {/* Sertifikat Penghargaan #JuaraVibeCoding */}
      <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-100 shadow-sm space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-slate-900 text-xl flex items-center gap-2">
              <Award className="w-6 h-6 text-indigo-600 animate-bounce" /> Sertifikat Penghargaan
            </h3>
            <p className="text-slate-500 text-xs md:text-sm mt-1">
              Apresiasi resmi atas dedikasi dan kontribusi inovatif Al Azery sebagai #JuaraVibeCoding Participant oleh Google Developer Groups.
            </p>
          </div>
          <span className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-100 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Google Developer Groups (GDG)
          </span>
        </div>

        <div className="relative rounded-2xl overflow-hidden border border-slate-200/60 shadow-lg group bg-slate-50">
          <img 
            src={certificateImg} 
            alt="Sertifikat Penghargaan Al Azery - JuaraVibeCoding" 
            referrerPolicy="no-referrer"
            className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.01]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
        </div>
      </div>

      {/* Features Overview List */}
      <div className="space-y-4">
        <h3 className="font-bold text-slate-800 text-xl px-1">Mengapa Memilih Alfinance?</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-6 bg-white rounded-2xl border border-slate-100 hover:border-indigo-100 shadow-sm transition-all flex items-start gap-4">
            <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600 flex-shrink-0">
              <LayoutDashboard className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">Interactive Dashboard</h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                Menyediakan analitik real-time terhadap total saldo saat ini, pemasukan, pengeluaran, perbandingan aktivitas harian serta tren mingguan yang mudah dipahami.
              </p>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 hover:border-indigo-100 shadow-sm transition-all flex items-start gap-4">
            <div className="p-3 rounded-xl bg-violet-50 text-violet-600 flex-shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">AI Advisor (Eksklusif)</h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                Konsultan finansial pribadi Anda yang didukung teknologi cerdas untuk menganalisa, menyarankan, dan mengoreksi kebiasaan bertransaksi Anda.
              </p>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 hover:border-indigo-100 shadow-sm transition-all flex items-start gap-4">
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 flex-shrink-0">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">Arus Kas & Transaksi</h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                Pencatatan pemasukan dan pengeluaran instan, lengkap dengan fitur manajemen impor/ekspor data dari dan ke file format CSV secara ringkas.
              </p>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 hover:border-indigo-100 shadow-sm transition-all flex items-start gap-4">
            <div className="p-3 rounded-xl bg-rose-50 text-rose-600 flex-shrink-0">
              <PieChart className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">Smart Budgeting</h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                Sistem pendeteksi anggaran pintar otomatis. Menghubungkan limit anggaran Anda secara real-time langsung dengan kategori pengeluaran transaksi Anda.
              </p>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 hover:border-indigo-100 shadow-sm transition-all flex items-start gap-4">
            <div className="p-3 rounded-xl bg-amber-50 text-amber-600 flex-shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">Target Tabungan</h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                Atur impian finansial Anda dengan tenggat waktu cerdas, kalkulasi progres otomatis, serta representasi visual indikator target tabungan yang elegan.
              </p>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-100 hover:border-indigo-100 shadow-sm transition-all flex items-start gap-4">
            <div className="p-3 rounded-xl bg-teal-50 text-teal-600 flex-shrink-0">
              <Tags className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-1">Kategori Kustom</h4>
              <p className="text-slate-500 text-xs leading-relaxed">
                Sesuaikan skema pendapatan atau pengeluaran Anda secara eksklusif dengan pilihan set ikon visual serta palet warna estetika yang kaya.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <p className="text-xs text-slate-400 font-medium tracking-wider uppercase">
          &copy; 2026 Alfinance &mdash; All Rights Reserved.
        </p>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
          Dibuat oleh <strong className="text-slate-600 font-semibold">al azery</strong> dengan <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" />
        </div>
      </div>
    </div>
  );
}
