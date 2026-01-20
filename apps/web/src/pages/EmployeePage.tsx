// file: apps/web/src/pages/EmployeePage.tsx
import React, { useState, useEffect } from 'react';

export default function EmployeePage() {
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [form, setForm] = useState({ username: '', password: '', name: '', role: 'KASIR' });

  const fetchData = () => {
    fetch('http://localhost:3000/users').then(res => res.json()).then(setUsers);
    fetch('http://localhost:3000/logs').then(res => res.json()).then(setLogs);
  };

  useEffect(() => { fetchData(); }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('http://localhost:3000/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    setForm({ username: '', password: '', name: '', role: 'KASIR' });
    fetchData();
  };

  return (
    <div className="p-8 h-full overflow-y-auto">
      <h1 className="text-3xl font-black mb-8">Karyawan & Keamanan</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* FORM TAMBAH KARYAWAN */}
        <div className="bg-white p-6 rounded-[30px] shadow-sm border border-slate-100">
          <h2 className="font-bold mb-6">Tambah Staff Baru</h2>
          <form onSubmit={handleAddUser} className="space-y-4">
            <input placeholder="Nama Lengkap" className="w-full p-4 bg-slate-50 rounded-2xl border" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            <input placeholder="Username Login" className="w-full p-4 bg-slate-50 rounded-2xl border" value={form.username} onChange={e => setForm({...form, username: e.target.value})} required />
            <input type="password" placeholder="Password" className="w-full p-4 bg-slate-50 rounded-2xl border" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
            <select className="w-full p-4 bg-slate-50 rounded-2xl border font-bold" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
              <option value="KASIR">KASIR</option>
              <option value="ADMIN">ADMIN</option>
              <option value="OWNER">OWNER</option>
            </select>
            <button className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-blue-100">SIMPAN STAFF</button>
          </form>
        </div>

        {/* DAFTAR KARYAWAN */}
        <div className="bg-white rounded-[30px] shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="p-4 text-[10px] font-black uppercase text-slate-400">Nama</th>
                <th className="p-4 text-[10px] font-black uppercase text-slate-400">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u: any) => (
                <tr key={u.id} className="border-b">
                  <td className="p-4 font-bold">{u.name}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black ${u.role === 'OWNER' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>{u.role}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* LOG AKTIVITAS (AUDIT LOG) */}
        <div className="bg-slate-900 text-slate-300 p-6 rounded-[30px] shadow-sm overflow-hidden h-fit">
          <h2 className="text-white font-bold mb-6 flex items-center gap-2">🛡️ Audit Log</h2>
          <div className="space-y-4 font-mono text-[10px]">
            {logs.map((l: any) => (
              <div key={l.id} className="border-b border-slate-800 pb-2">
                <span className="text-blue-400">[{new Date(l.createdAt).toLocaleTimeString()}]</span> <span className="text-white font-bold">{l.userName}</span> melakukan <span className="text-yellow-400">{l.action}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}