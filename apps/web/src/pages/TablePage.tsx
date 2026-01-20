// file: apps/web/src/pages/TablePage.tsx
import React, { useState, useEffect } from 'react';

export default function TablePage({ user }: { user: any }) {
  const [tables, setTables] = useState([]);
  const [newNumber, setNewNumber] = useState('');
  
  // Identifikasi Role
  const isAdmin = user.role === 'ADMIN' || user.role === 'OWNER';
  const isKasir = user.role === 'KASIR';

  const fetchTables = async () => {
    try {
      const res = await fetch('http://localhost:3000/tables');
      const data = await res.json();
      if (Array.isArray(data)) setTables(data);
    } catch (error) {
      console.error("Gagal mengambil data meja", error);
    }
  };

  useEffect(() => { fetchTables(); }, []);

  const addTable = async () => {
    if (!newNumber) return;
    await fetch('http://localhost:3000/tables', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ number: newNumber })
    });
    setNewNumber('');
    fetchTables();
  };

  const kosongkanMeja = async (id: string) => {
    // Pesan konfirmasi agar tidak tidak sengaja terklik
    const yakin = window.confirm("Kosongkan meja? Pastikan pelanggan sudah membayar.");
    if (!yakin) return;

    await fetch(`http://localhost:3000/tables/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'AVAILABLE' })
    });
    fetchTables();
  };

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-black text-slate-800">Manajemen Meja</h1>
        <div className="bg-white px-4 py-2 rounded-2xl shadow-sm border text-xs font-bold text-slate-400 uppercase tracking-widest">
            Role: <span className="text-blue-600">{user.role}</span>
        </div>
      </div>
      
      {/* SECTION TAMBAH MEJA: HANYA MUNCUL UNTUK ADMIN/OWNER */}
      {isAdmin && (
        <div className="flex gap-4 mb-10 bg-white p-6 rounded-[30px] shadow-sm border border-slate-100">
          <input 
            placeholder="Nomor Meja Baru..." 
            className="border-none bg-slate-100 p-4 rounded-2xl flex-1 outline-blue-500 font-bold text-slate-700"
            value={newNumber} onChange={e => setNewNumber(e.target.value)}
          />
          <button onClick={addTable} className="bg-blue-600 hover:bg-blue-700 text-white px-10 rounded-2xl font-black transition-all active:scale-95">
            + TAMBAH MEJA
          </button>
        </div>
      )}

      {/* Tampilan informasi untuk Kasir */}
      {isKasir && (
        <div className="mb-10 p-4 bg-blue-50 text-blue-600 rounded-2xl text-sm font-bold border border-blue-100 flex items-center gap-3">
          <span>ℹ️</span>
          <span>Anda berada dalam mode Kasir: Anda bisa melihat dan mengosongkan meja, namun tidak bisa menambah meja.</span>
        </div>
      )}

      {/* GRID MEJA */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {tables.map((t: any) => (
          <div 
            key={t.id} 
            className={`relative p-8 rounded-[40px] border-4 text-center transition-all shadow-sm ${
              t.status === 'AVAILABLE' 
              ? 'bg-white border-slate-50' 
              : 'bg-red-50 border-red-200'
            }`}
          >
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Meja</p>
            <h3 className={`text-5xl font-black ${t.status === 'AVAILABLE' ? 'text-slate-800' : 'text-red-600'}`}>
              {t.number}
            </h3>
            
            <div className="mt-4">
              <span className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-tighter ${
                t.status === 'AVAILABLE' ? 'bg-green-100 text-green-600' : 'bg-red-200 text-red-700'
              }`}>
                {t.status}
              </span>
            </div>

            {/* TOMBOL KOSONGKAN: Sekarang Kasir juga bisa melihat tombol ini jika meja terisi */}
            {t.status === 'OCCUPIED' && (
              <button 
                onClick={() => kosongkanMeja(t.id)}
                className="mt-6 w-full bg-white border-2 border-red-200 text-red-600 py-3 rounded-2xl font-black text-xs hover:bg-red-600 hover:text-white transition-all active:scale-95 shadow-sm"
              >
                KOSONGKAN MEJA
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}