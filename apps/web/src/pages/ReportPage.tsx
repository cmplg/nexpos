// file: apps/web/src/pages/ReportPage.tsx
import React, { useEffect, useState } from 'react';
import { formatCurrency } from '../lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#2563eb', '#10b981', '#f59e0b'];

export default function ReportPage({ user }: { user: any }) {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch(`http://localhost:3000/reports?outletId=${user.outletId || ''}`)
      .then(res => res.json())
      .then(setData)
      .catch(e => console.error(e));
  }, [user.outletId]);

  // PROTEKSI LAYAR PUTIH
  if (!data || !data.salesByPayment) return <div className="p-20 text-center font-black text-slate-300 animate-pulse text-2xl">MEMUAT LAPORAN...</div>;

  return (
    <div className="p-8 bg-slate-50 h-full overflow-y-auto font-sans">
        {/* Konten Dashboard (Gunakan kode ReportPage kamu sebelumnya di sini) */}
        <h1 className="text-3xl font-black mb-8">Dashboard Admin</h1>
        <div className="bg-blue-600 p-10 rounded-[40px] text-white shadow-2xl mb-8">
            <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Total Omzet</p>
            <h2 className="text-5xl font-black">{formatCurrency(data.totalRevenue)}</h2>
        </div>
        {/* Sisipkan grafik Recharts di sini */}
    </div>
  );
}