import React, { useState, useEffect } from 'react';
import { subscribeToActivityLogs } from '../lib/db';
import { useAuth } from '../contexts/AuthContext';
import { ActivityLog } from '../types';
import { Clock, Plus, Trash2, Edit2, Search, FileText, Download } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function ActivityLogs() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('SEMUA');

  useEffect(() => {
    if (!user) return;
    const unsubscribe = subscribeToActivityLogs(user.uid, (data) => {
      setLogs(data);
    });
    return () => unsubscribe();
  }, [user]);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.logText.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'SEMUA' || log.actionType === filterType;
    return matchesSearch && matchesType;
  });

  // LOGIKA EKSPOR CSV (CLIENT-SIDE)
  const handleExportCSV = () => {
    if (filteredLogs.length === 0) return;

    // Definisikan header kolom spreadsheet
    const headers = ['ID Log', 'Tanggal', 'Tipe Aktivitas', 'Detail Aktivitas'];

    // Baris data dengan sanitasi quote & koma yang aman
    const rows = filteredLogs.map(log => {
      const dateStr = log.createdAt 
        ? (typeof log.createdAt === 'string' ? new Date(log.createdAt) : log.createdAt?.toDate ? log.createdAt.toDate() : new Date())
        : new Date();
      const formattedDate = format(dateStr, "dd MMMM yyyy HH:mm 'WIB'", { locale: id });

      return [
        `"${(log.id || '').replace(/"/g, '""')}"`,
        `"${formattedDate.replace(/"/g, '""')}"`,
        `"${log.actionType.replace(/"/g, '""')}"`,
        `"${log.logText.replace(/"/g, '""')}"`
      ];
    });

    const currentDateStr = format(new Date(), "dd MMMM yyyy", { locale: id });
    const footerText = `"Laporan resmi dihasilkan oleh Alfinance Audit System pada ${currentDateStr}. Data bersifat read-only."`;

    // Buat format komplit CSV
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(',')),
      '',
      footerText
    ].join('\n');

    // Buat Blob dan download secara instan di browser
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Alfinance_Audit_Logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // LOGIKA EKSPOR PDF (CLIENT-SIDE & PRINT OPTIMIZED)
  const handleExportPDF = () => {
    if (filteredLogs.length === 0) return;

    /* 
      ========================================================================
      NEXT.JS & REAL PDF LIBRARY INTEGRATION PLACEHOLDER (jsPDF / pdfmake)
      ========================================================================
      Jika Anda ingin beralih menggunakan library pihak ketiga di sistem Next.js atau Vite:
      
      1. Install package: `npm install jspdf jspdf-autotable`
      
      2. Terapkan kode integrasi:
         import { jsPDF } from 'jspdf';
         import 'jspdf-autotable';

         const doc = new jsPDF();
         
         // Judul Laporan
         doc.text('Alfinance Audit Trail Log', 14, 20);
         
         // Membuat Tabel Log
         const tableRows = filteredLogs.map(log => [
           log.actionType,
           log.createdAt ? format(new Date(log.createdAt), "dd MMMM yyyy HH:mm") : '',
           log.logText
         ]);
         
         doc.autoTable({
           head: [['Tipe', 'Tanggal', 'Detail Aktivitas']],
           body: tableRows,
           startY: 30,
         });
         
         // Menambahkan Footer Pengaman
         const totalPages = doc.internal.getNumberOfPages();
         for (let i = 1; i <= totalPages; i++) {
           doc.setPage(i);
           doc.setFontSize(8);
           doc.text(
             'Laporan resmi dihasilkan oleh Alfinance Audit System pada ${currentDateStr}. Data bersifat read-only.', 
             14, 
             doc.internal.pageSize.height - 10
           );
         }
         
         doc.save('Alfinance-Audit-Log.pdf');
      ========================================================================
    */

    // Solusi Premium: Membuka Jendela Cetak Interaktif & Siap Simpan Menjadi File PDF Resmi
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Gagal membuka jendela cetak. Pastikan pop-up browser diperbolehkan.');
      return;
    }

    const currentDateStr = format(new Date(), "dd MMMM yyyy HH:mm 'WIB'", { locale: id });
    const logsHtml = filteredLogs.map((log) => {
      const dateStr = log.createdAt 
        ? (typeof log.createdAt === 'string' ? new Date(log.createdAt) : log.createdAt?.toDate ? log.createdAt.toDate() : new Date())
        : new Date();
      const formattedDate = format(dateStr, "dd MMMM yyyy - HH:mm 'WIB'", { locale: id });
      
      let badgeStyle = "background-color: #f1f5f9; color: #334155; border: 1px solid #e2e8f0;";
      if (log.actionType === 'TAMBAH') {
        badgeStyle = "background-color: #ecfdf5; color: #047857; border: 1px solid #a7f3d0;";
      } else if (log.actionType === 'HAPUS') {
        badgeStyle = "background-color: #fef2f2; color: #b91c1c; border: 1px solid #fecaca;";
      } else if (log.actionType === 'EDIT') {
        badgeStyle = "background-color: #fffbeb; color: #b45309; border: 1px solid #fde68a;";
      }

      return `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 12px; font-size: 13px; font-weight: bold;">
            <span style="display: inline-block; padding: 4px 10px; border-radius: 6px; font-weight: 800; text-transform: uppercase; font-size: 11px; ${badgeStyle}">
              ${log.actionType}
            </span>
          </td>
          <td style="padding: 12px; font-size: 13px; color: #475569; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            ${formattedDate}
          </td>
          <td style="padding: 12px; font-size: 13px; color: #1e293b; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.5; white-space: normal;">
            ${log.logText}
          </td>
        </tr>
      `;
    }).join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>Laporan Resmi Audit Log Alfinance - ${currentDateStr}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
            body {
              font-family: 'Plus Jakarta Sans', -apple-system, sans-serif;
              color: #0f172a;
              margin: 40px;
              line-height: 1.6;
              background-color: #ffffff;
            }
            .header-container {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              border-bottom: 3px double #cbd5e1;
              padding-bottom: 24px;
              margin-bottom: 32px;
            }
            .logo-title {
              font-size: 26px;
              font-weight: 800;
              letter-spacing: -0.025em;
              color: #4338ca;
              margin: 0;
            }
            .subtitle {
              font-size: 13px;
              color: #475569;
              margin: 6px 0 0 0;
              font-weight: 500;
            }
            .meta-info {
              text-align: right;
              font-size: 12px;
              color: #475569;
              line-height: 1.5;
            }
            .meta-info strong {
              color: #0f172a;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 60px;
            }
            th {
              background-color: #f8fafc;
              border-bottom: 2px solid #e2e8f0;
              border-top: 1px solid #e2e8f0;
              padding: 14px 12px;
              font-size: 12px;
              font-weight: 800;
              text-transform: uppercase;
              color: #334155;
              text-align: left;
              letter-spacing: 0.05em;
            }
            .footer {
              position: fixed;
              bottom: 30px;
              left: 40px;
              right: 40px;
              border-top: 1px solid #e2e8f0;
              padding-top: 16px;
              font-size: 11px;
              color: #64748b;
              text-align: center;
              font-weight: 600;
              letter-spacing: 0.01em;
            }
            @media print {
              body { margin: 20px; }
              .footer { position: fixed; bottom: 15px; }
            }
          </style>
        </head>
        <body>
          <div class="header-container">
            <div>
              <h1 class="logo-title">ALFINANCE AUDIT TRAIL</h1>
              <p class="subtitle">Laporan resmi pelacakan aktivitas & integritas sistem database finansial harian.</p>
            </div>
            <div class="meta-info">
              <div>Dicetak Oleh: <strong>${user?.email || 'User Alfinance'}</strong></div>
              <div>Tanggal Server: <strong>${currentDateStr}</strong></div>
              <div>Jumlah Baris: <strong>${filteredLogs.length} Entri</strong></div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 15%;">Aksi</th>
                <th style="width: 30%;">Waktu Riwayat</th>
                <th style="width: 55%;">Detail Aktivitas Keuangan</th>
              </tr>
            </thead>
            <tbody>
              ${logsHtml}
            </tbody>
          </table>

          <div class="footer">
            Laporan resmi dihasilkan oleh Alfinance Audit System pada ${currentDateStr}. Data bersifat read-only.
          </div>

          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);

    printWindow.document.close();
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center w-full">
         <Clock className="w-16 h-16 text-slate-300 mb-4" />
         <h3 className="text-xl font-bold text-slate-700">Silakan Masuk</h3>
         <p className="text-slate-500 mt-2">Anda perlu masuk untuk melihat riwayat aktivitas.</p>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center border border-indigo-100">
              <Clock className="w-5 h-5" />
            </div>
            Riwayat Aktivitas & Audit Log
          </h2>
          <p className="text-slate-500 mt-2 text-sm sm:text-base">
            Catatan transparan aktivitas keuangan Anda yang tidak dapat diubah.
          </p>
        </div>

        {/* Tombol Aksi Ekspor Premium */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleExportPDF}
            disabled={filteredLogs.length === 0}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-50 hover:bg-rose-100/80 active:bg-rose-200 text-rose-700 hover:text-rose-800 border border-rose-100 hover:border-rose-200 font-extrabold rounded-xl text-xs sm:text-sm shadow-sm transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            title="Sajikan laporan PDF resmi siap cetak"
          >
            <FileText className="w-4 h-4" />
            <span>Ekspor PDF</span>
          </button>
          <button
            onClick={handleExportCSV}
            disabled={filteredLogs.length === 0}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100/80 active:bg-emerald-200 text-emerald-700 hover:text-emerald-800 border border-emerald-100 hover:border-emerald-200 font-extrabold rounded-xl text-xs sm:text-sm shadow-sm transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            title="Unduh log data mentah CSV"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari aktivitas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-400 transition-all shadow-sm"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
          {['SEMUA', 'TAMBAH', 'HAPUS', 'EDIT'].map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                filterType === type 
                  ? 'bg-slate-800 text-white border-slate-800 shadow-md' 
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-sm'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-4 sm:p-8">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-6 h-6 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-700">Tidak ada log aktivitas</h3>
            <p className="text-slate-500 text-sm mt-1">Belum ada aktivitas yang tercatat atau sesuai dengan pencarian Anda.</p>
          </div>
        ) : (
          <div className="relative border-l-2 border-slate-100/80 ml-5 sm:ml-6 space-y-8 pb-4">
            {filteredLogs.map((log, index) => {
              
              let badgeColor = '';
              let badgeBg = '';
              let Icon = Clock;
              
              if (log.actionType === 'TAMBAH') {
                badgeColor = 'text-emerald-700';
                badgeBg = 'bg-emerald-50 border-emerald-200';
                Icon = Plus;
              } else if (log.actionType === 'HAPUS') {
                badgeColor = 'text-rose-700';
                badgeBg = 'bg-rose-50 border-rose-200';
                Icon = Trash2;
              } else if (log.actionType === 'EDIT') {
                badgeColor = 'text-amber-700';
                badgeBg = 'bg-amber-50 border-amber-200';
                Icon = Edit2;
              }
              
              const dateStr = log.createdAt 
                ? (typeof log.createdAt === 'string' ? new Date(log.createdAt) : log.createdAt?.toDate ? log.createdAt.toDate() : new Date())
                : new Date();
                
              return (
                <div key={log.id} className="relative pl-8 sm:pl-10 group">
                  {/* Timeline Dot with Icon */}
                  <div className={`absolute -left-[17px] top-1 w-8 h-8 rounded-full border-[3px] border-white flex items-center justify-center shadow-sm transition-transform group-hover:scale-110 ${badgeBg}`}>
                    <Icon className={`w-3.5 h-3.5 ${badgeColor}`} />
                  </div>
                  
                  {/* Content Box */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4 bg-slate-50/50 hover:bg-slate-50 border border-transparent hover:border-slate-100 p-4 rounded-2xl transition-colors">
                    <div className="flex-1 space-y-2">
                       <div className="flex items-center gap-2">
                         <span className={`px-2 py-0.5 rounded text-[10px] font-black tracking-wider uppercase border shadow-sm ${badgeBg} ${badgeColor}`}>
                           {log.actionType}
                         </span>
                         <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                           <Clock className="w-3.5 h-3.5" />
                           {format(dateStr, "dd MMMM yyyy - HH:mm 'WIB'", { locale: id })}
                         </span>
                       </div>
                       <p className="text-sm font-medium text-slate-700 leading-relaxed">
                         {log.logText}
                       </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
