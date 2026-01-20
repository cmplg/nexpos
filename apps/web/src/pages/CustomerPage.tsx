// file: apps/web/src/pages/CustomerPage.tsx
import React, { useState, useEffect } from 'react';

export default function CustomerPage({ user }: { user: any }) { // Tambah properti user
  const [customers, setCustomers] = useState([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const isAdmin = user.role === 'ADMIN' || user.role === 'OWNER';

  const fetchCustomers = () => {
    fetch('http://localhost:3000/customers').then(res => res.json()).then(setCustomers);
  };

  useEffect(() => { fetchCustomers(); }, []);

  const addCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!isAdmin) return alert("Hanya Admin yang bisa mendaftarkan member!");
    await fetch('http://localhost:3000/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone })
    });
    setName(''); setPhone('');
    fetchCustomers();
  };

  return (
    <div className="p-8 h-full overflow-y-auto">
      <h1 className="text-3xl font-black mb-8 text-slate-800">Pelanggan & Loyalty</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* FORM INI HANYA UNTUK ADMIN */}
        {isAdmin ? (
          <form onSubmit={addCustomer} className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 h-fit">
            <h2 className="font-black text-xl mb-6">Daftar Member</h2>
            <div className="space-y-4">
              <input placeholder="Nama Lengkap" className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-blue-500 font-bold" value={name} onChange={e => setName(e.target.value)} required />
              <input placeholder="Nomor HP" className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-blue-500 font-bold" value={phone} onChange={e => setPhone(e.target.value)} required />
              <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-blue-100">SIMPAN MEMBER</button>
            </div>
          </form>
        ) : (
          <div className="bg-blue-600 p-8 rounded-[40px] text-white shadow-xl flex flex-col justify-center h-fit">
            <h2 className="font-black text-2xl mb-2">Loyalty Program</h2>
            <p className="text-blue-100 text-sm italic">"Berikan poin setiap pelanggan bertransaksi untuk menjaga kesetiaan mereka."</p>
          </div>
        )}

        {/* TABEL LIST */}
        <div className="lg:col-span-2 bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b">
              <tr className="text-[10px] font-black uppercase text-slate-400">
                <th className="p-6">Nama</th>
                <th className="p-6">Kontak</th>
                <th className="p-6">Loyalty Poin</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c: any) => (
                <tr key={c.id} className="border-b border-slate-50">
                  <td className="p-6 font-bold">{c.name}</td>
                  <td className="p-6 text-slate-400 font-mono text-sm">{c.phone}</td>
                  <td className="p-6">
                    <span className="bg-yellow-100 text-yellow-700 px-4 py-2 rounded-2xl font-black text-xs">
                      ⭐ {c.points} POIN
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}