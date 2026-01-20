// file: apps/web/src/pages/ShiftPage.tsx
import React, { useState, useEffect } from 'react';
import { formatCurrency } from '../lib/utils';

export default function ShiftPage({ user }: { user: any }) {
  const [activeShift, setActiveShift] = useState<any>(null);
  const [summary, setSummary] = useState<any>(null);
  const [shiftTransactions, setShiftTransactions] = useState([]);
  const [actualCash, setActualCash] = useState('');
  const [returnCap, setReturnCap] = useState(false);

  const loadData = async () => {
    const res = await fetch(`http://localhost:3000/shifts/active/${user.id}`);
    const shift = await res.json();
    if (shift && shift.id) {
      setActiveShift(shift);
      const resSum = await fetch(`http://localhost:3000/shifts/summary/${shift.id}`);
      setSummary(await resSum.json());
      const resTrx = await fetch(`http://localhost:3000/shifts/transactions/${shift.id}`);
      setShiftTransactions(await resTrx.json());
    } else {
      setActiveShift(null);
    }
  };

  useEffect(() => { loadData(); }, [user.id]);

  const expectedCash = activeShift ? (activeShift.startingCash + (summary?.cashSold || 0)) : 0;
  const diff = Number(actualCash) - expectedCash;

  const handleClose = async () => {
    if (!actualCash) return alert("Isi uang fisik!");
    await fetch(`http://localhost:3000/shifts/close/${activeShift.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...summary, actualCash: Number(actualCash), returnedCapital: returnCap })
    });
    window.print(); // Cetak Laporan
    window.location.reload();
  };

  if (!activeShift) return (
    <div className="p-8 h-full flex items-center justify-center">
        {/* Tampilan Buka Shift Tetap Sama */}
        <button onClick={() => window.location.reload()} className="bg-blue-600 text-white p-4 rounded-xl">Refresh Data</button>
    </div>
  );

  return (
    <div className="p-8 bg-slate-50 h-full overflow-y-auto font-sans print:bg-white print:p-0">
      <div className="max-w-2xl mx-auto space-y-6 print:max-w-full">
        
        {/* HEADER LAPORAN (Hanya muncul saat print) */}
        <div className="hidden print:block text-center border-b-2 border-dashed pb-6 mb-6">
            <h1 className="text-xl font-bold">LAPORAN PENUTUPAN SHIFT</h1>
            <p className="text-sm">{user.outlet?.name}</p>
            <p className="text-xs">Kasir: {user.name} | Tgl: {new Date().toLocaleString()}</p>
        </div>

        {/* RINGKASAN UANG */}
        <div className="bg-white p-8 rounded-[40px] shadow-sm border print:shadow-none print:border-none">
          <h2 className="font-black text-xl mb-6">Pencocokan Kas</h2>
          <div className="space-y-4">
            <div className="flex justify-between text-slate-500 font-bold">
                <span>Modal Awal</span>
                <span>{formatCurrency(activeShift.startingCash)}</span>
            </div>
            <div className="flex justify-between text-slate-500 font-bold">
                <span>Total Cash Masuk</span>
                <span>{formatCurrency(summary?.cashSold)}</span>
            </div>
            <div className="flex justify-between border-t pt-4 font-black text-lg">
                <span>Total Seharusnya</span>
                <span>{formatCurrency(expectedCash)}</span>
            </div>
            
            <div className="print:hidden">
                <label className="text-[10px] font-black text-slate-400 uppercase">Uang Fisik di Laci</label>
                <input type="number" className="w-full p-4 bg-slate-50 rounded-2xl text-2xl font-black text-blue-600" value={actualCash} onChange={e => setActualCash(e.target.value)} placeholder="0" />
            </div>

            <div className={`p-4 rounded-2xl flex justify-between font-black ${diff >= 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                <span>{diff >= 0 ? 'SELISIH LEBIH (PLUS)' : 'SELISIH KURANG (MINUS)'}</span>
                <span>{formatCurrency(diff)}</span>
            </div>
          </div>
        </div>

        {/* RINCIAN TRANSAKSI (List Lengkap) */}
        <div className="bg-white p-8 rounded-[40px] shadow-sm border print:shadow-none print:border-none">
          <h2 className="font-black text-sm uppercase tracking-widest text-slate-400 mb-6">Daftar Transaksi</h2>
          <div className="space-y-3">
            {shiftTransactions.map((t: any) => (
                <div key={t.id} className="flex justify-between text-xs border-b border-slate-50 pb-2">
                    <span>{t.invoiceNumber.slice(-5)} - {t.paymentMethod}</span>
                    <span className="font-bold">{formatCurrency(t.totalAmount)}</span>
                </div>
            ))}
          </div>
          <div className="mt-8 pt-4 border-t-2 border-dashed">
             <div className="flex justify-between font-black text-blue-600">
                <span>TOTAL SEMUA (CASH+QRIS+DEBIT)</span>
                <span>{formatCurrency(summary?.totalSold)}</span>
             </div>
          </div>
        </div>

        <button onClick={handleClose} className="w-full bg-slate-900 text-white py-6 rounded-[30px] font-black text-xl print:hidden">
            AKHIRI SHIFT & CETAK LAPORAN
        </button>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * { visibility: hidden; }
          .print\:block, .print\:block * { visibility: visible; }
          .print\:max-w-full { max-width: 100% !important; position: absolute; left: 0; top: 0; }
          button { display: none !important; }
        }
      `}} />
    </div>
  );
}