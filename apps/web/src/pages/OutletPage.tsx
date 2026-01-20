// file: apps/web/src/pages/OutletPage.tsx
import React, { useState, useEffect } from 'react';

export default function OutletPage({ user }: { user: any }) {
  const [form, setForm] = useState({ name: '', address: '', phone: '', taxRate: 0.11, footerMessage: '', receiptSize: '58mm' });
  const [hasOutlet, setHasOutlet] = useState(false);
  const [myOutletId, setMyOutletId] = useState('');

  useEffect(() => {
    // Ambil data outlet berdasarkan outletId milik user yang sedang login
    fetch('http://localhost:3000/outlets').then(res => res.json()).then(data => {
      const found = data.find((o: any) => o.id === user.outletId);
      if (found) {
        setHasOutlet(true);
        setMyOutletId(found.id);
        setForm({
          name: found.name,
          address: found.address || '',
          phone: found.phone || '',
          taxRate: found.taxRate || 0.11,
          footerMessage: found.footerMessage || '',
          receiptSize: found.receiptSize || '58mm'
        });
      }
    });
  }, [user.outletId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = hasOutlet ? `http://localhost:3000/outlets/${myOutletId}` : 'http://localhost:3000/outlets';
    const method = hasOutlet ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });

    if (res.ok) {
      alert("Berhasil! Silakan Logout dan Login kembali untuk melihat perubahan.");
      window.location.reload();
    }
  };

  return (
    <div className="p-8 bg-slate-50 h-full overflow-y-auto">
      <h1 className="text-3xl font-black mb-2 text-slate-800">
        {hasOutlet ? '⚙️ Pengaturan Outlet' : '🏠 Daftarkan Outlet Baru'}
      </h1>
      <p className="text-slate-400 mb-8 font-medium">Data ini akan tampil pada struk belanja pelanggan.</p>
      
      <form onSubmit={handleSave} className="max-w-4xl bg-white p-10 rounded-[40px] shadow-sm border border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
            <h2 className="font-black text-blue-600 uppercase text-[10px] tracking-[0.2em]">Identitas Resto</h2>
            <input placeholder="Nama Restoran" className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-blue-500 font-bold" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            <textarea placeholder="Alamat Lengkap" className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-blue-500 text-sm h-32" value={form.address} onChange={e => setForm({...form, address: e.target.value})} required />
            <input placeholder="No. Telepon" className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-blue-500 font-bold" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
        </div>

        <div className="space-y-4">
            <h2 className="font-black text-blue-600 uppercase text-[10px] tracking-[0.2em]">Setting Struk & Pajak</h2>
            <div>
                <label className="text-[10px] font-black text-slate-400 ml-1">PAJAK PPN (0.11 = 11%)</label>
                <input type="number" step="0.01" className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-blue-500 font-bold" value={form.taxRate} onChange={e => setForm({...form, taxRate: parseFloat(e.target.value)})} />
            </div>
            <select className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-blue-500 font-bold" value={form.receiptSize} onChange={e => setForm({...form, receiptSize: e.target.value})}>
                <option value="58mm">Printer Thermal 58mm</option>
                <option value="80mm">Printer Thermal 80mm</option>
            </select>
            <input placeholder="Pesan Footer (Cth: Datang Lagi Ya!)" className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-blue-500 text-sm italic" value={form.footerMessage} onChange={e => setForm({...form, footerMessage: e.target.value})} />
            
            <button className="w-full bg-blue-600 text-white py-5 rounded-3xl font-black shadow-lg shadow-blue-100 mt-4 active:scale-95 transition-all">
                {hasOutlet ? 'UPDATE PENGATURAN' : 'DAFTARKAN SEKARANG'}
            </button>
        </div>
      </form>
    </div>
  );
}