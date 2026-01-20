// file: apps/web/src/pages/InventoryPage.tsx
import React, { useState, useEffect } from 'react';
import { formatCurrency } from '../lib/utils';

export default function InventoryPage({ user }: { user: any }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['Semua']);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('Semua');
  
  // State Form (Untuk Tambah & Edit)
  const [isEdit, setIsEdit] = useState(false);
  const [currentId, setCurrentId] = useState('');
  const [form, setForm] = useState({ name: '', price: '', stock: '', category: 'Minuman', description: '', options: '' });

  const fetchData = async () => {
    const res = await fetch(`http://localhost:3000/products?search=${search}&category=${filterCat}`);
    const data = await res.json();
    setProducts(data);

    const resCat = await fetch('http://localhost:3000/categories');
    const dataCat = await resCat.json();
    setCategories(['Semua', ...dataCat]);
  };

  useEffect(() => { fetchData(); }, [search, filterCat]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = isEdit ? `http://localhost:3000/products/${currentId}` : 'http://localhost:3000/products';
    const method = isEdit ? 'PUT' : 'POST';

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });

    setForm({ name: '', price: '', stock: '', category: 'Minuman', description: '', options: '' });
    setIsEdit(false);
    fetchData();
  };

  const handleEdit = (p: any) => {
    setIsEdit(true);
    setCurrentId(p.id);
    setForm({ name: p.name, price: p.price.toString(), stock: p.stock.toString(), category: p.category, description: p.description || '', options: p.options || '' });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Hapus produk ini?")) return;
    await fetch(`http://localhost:3000/products/${id}`, { method: 'DELETE' });
    fetchData();
  };

  return (
    <div className="p-8 h-full overflow-y-auto bg-slate-50">
      <h1 className="text-3xl font-black mb-8">Katalog Produk</h1>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* FORM PANEL */}
        <div className="bg-white p-6 rounded-[30px] shadow-sm border border-slate-100 h-fit sticky top-0">
          <h2 className="font-black text-xl mb-6">{isEdit ? '📝 Edit Produk' : '✨ Tambah Produk'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input placeholder="Nama Produk" className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-blue-500 font-bold" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            <div className="grid grid-cols-2 gap-2">
                <input placeholder="Harga" type="number" className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-blue-500 font-bold" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required />
                <input placeholder="Stok" type="number" className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-blue-500 font-bold" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} required />
            </div>
            <select className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-blue-500 font-bold" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                <option value="Minuman">Minuman</option>
                <option value="Makanan">Makanan</option>
                <option value="Snack">Snack</option>
                <option value="Lain-lain">Lain-lain</option>
            </select>
            <textarea placeholder="Keterangan Produk..." className="w-full p-4 bg-slate-50 rounded-2xl border-none outline-blue-500 font-medium text-sm" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
            <input placeholder="Opsi (cth: Less Ice, Normal Ice)" className="w-full p-4 bg-slate-100 rounded-2xl border-none outline-blue-500 text-xs font-bold" value={form.options} onChange={e => setForm({...form, options: e.target.value})} />
            
            <div className="flex gap-2 pt-4">
                {isEdit && <button type="button" onClick={() => {setIsEdit(false); setForm({name:'', price:'', stock:'', category:'Minuman', description:'', options:''})}} className="flex-1 bg-slate-200 p-4 rounded-2xl font-bold">Batal</button>}
                <button className="flex-[2] bg-blue-600 text-white p-4 rounded-2xl font-black shadow-lg shadow-blue-100">SIMPAN</button>
            </div>
          </form>
        </div>

        {/* LIST PANEL */}
        <div className="lg:col-span-3 space-y-6">
          {/* SEARCH & FILTER */}
          <div className="flex gap-4">
            <input placeholder="Cari nama produk..." className="flex-1 p-4 rounded-2xl border-none shadow-sm outline-blue-500 font-bold" value={search} onChange={e => setSearch(e.target.value)} />
            <select className="p-4 rounded-2xl border-none shadow-sm font-bold outline-blue-500 bg-white" value={filterCat} onChange={e => setFilterCat(e.target.value)}>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* TABLE */}
          <div className="bg-white rounded-[40px] shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b">
                <tr className="text-[10px] font-black uppercase text-slate-400">
                  <th className="p-6">Produk</th>
                  <th className="p-6">Harga</th>
                  <th className="p-6">Stok</th>
                  <th className="p-6">Kategori</th>
                  <th className="p-6 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p: any) => (
                  <tr key={p.id} className="border-b border-slate-50 hover:bg-blue-50/30 transition-colors">
                    <td className="p-6">
                        <p className="font-black text-slate-700">{p.name}</p>
                        <p className="text-[10px] text-slate-400 italic">{p.description || 'Tidak ada deskripsi'}</p>
                        {p.options && <p className="text-[9px] text-blue-500 font-bold mt-1">✨ Opsi: {p.options}</p>}
                    </td>
                    <td className="p-6 font-bold text-blue-600">{formatCurrency(p.price)}</td>
                    <td className="p-6">
                        <span className={`px-3 py-1 rounded-full font-black text-xs ${p.stock < 10 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                            {p.stock} pcs
                        </span>
                    </td>
                    <td className="p-6"><span className="bg-slate-100 px-3 py-1 rounded-lg text-[10px] font-bold">{p.category}</span></td>
                    <td className="p-6">
                        <div className="flex justify-center gap-2">
                            <button onClick={() => handleEdit(p)} className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all">✏️</button>
                            <button onClick={() => handleDelete(p.id)} className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all">🗑️</button>
                        </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}