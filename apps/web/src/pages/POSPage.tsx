// file: apps/web/src/pages/POSPage.tsx
import React, { useState, useEffect } from 'react';
import { useCartStore } from '../store/useCartStore';
import { formatCurrency } from '../lib/utils';
import PaymentModal from '../components/PaymentModal';
import ReceiptModal from '../components/ReceiptModal';

export default function POSPage({ user }: { user: any }) {
  const { items, addItem, updateQuantity, getTotal, clearCart } = useCartStore();
  const [products, setProducts] = useState([]);
  const [activeShift, setActiveShift] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastTrxData, setLastTrxData] = useState<any>(null);

  const fetchData = async () => {
    try {
      // 1. Cek Shift dengan aman
      const resShift = await fetch(`http://localhost:3000/shifts/active/${user.id}`);
      if (resShift.ok) {
        const data = await resShift.json();
        setActiveShift(data.id ? data : null);
      }

      // 2. Ambil Produk
      const resProd = await fetch('http://localhost:3000/products');
      if (resProd.ok) setProducts(await resProd.json());
      
    } catch (error) {
      console.error("Gagal sinkronisasi:", error);
    }
  };

  useEffect(() => { fetchData(); }, [user.id]);

  if (!activeShift) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-10 bg-white">
        <div className="text-8xl mb-6">🔒</div>
        <h2 className="text-3xl font-black mb-2">Kasir Terkunci</h2>
        <p className="text-slate-400 mb-8">Anda harus membuka shift sebelum bisa berjualan.</p>
        <button onClick={() => window.location.reload()} className="bg-blue-600 text-white px-10 py-4 rounded-3xl font-black shadow-lg">REFRESH DATA</button>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-sans">
       <div className="flex-1 p-6 overflow-y-auto">
          <h1 className="text-2xl font-black mb-6">Katalog Produk</h1>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {products.map((p: any) => (
              <div key={p.id} onClick={() => addItem(p, "")} className="bg-white p-4 rounded-[30px] shadow-sm cursor-pointer hover:ring-2 hover:ring-blue-600 transition-all">
                <div className="h-20 bg-slate-50 rounded-2xl mb-2"></div>
                <p className="font-bold text-sm h-10 overflow-hidden">{p.name}</p>
                <p className="text-blue-600 font-black">{formatCurrency(p.price)}</p>
              </div>
            ))}
          </div>
       </div>
       <div className="w-[350px] bg-white border-l p-6 shadow-2xl flex flex-col">
          <h2 className="font-black text-xl mb-6">Keranjang</h2>
          <div className="flex-1 overflow-y-auto space-y-4">
            {items.map(i => (
              <div key={i.cartId} className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border">
                <span className="text-xs font-bold flex-1">{i.name}</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => updateQuantity(i.cartId, i.quantity - 1)} className="w-6 h-6 bg-white border rounded">-</button>
                  <span className="text-sm">{i.quantity}</span>
                  <button onClick={() => updateQuantity(i.cartId, i.quantity + 1)} className="w-6 h-6 bg-white border rounded">+</button>
                </div>
              </div>
            ))}
          </div>
          <div className="border-t pt-4">
            <p className="text-2xl font-black text-blue-600 mb-4">{formatCurrency(getTotal())}</p>
            <button onClick={() => setIsModalOpen(true)} className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-lg shadow-lg">BAYAR</button>
          </div>
       </div>

       <PaymentModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} totalPrice={getTotal()} onSuccess={(d) => { setLastTrxData(d); setShowReceipt(true); }} tableNumber="" customerId="" />
       <ReceiptModal isOpen={showReceipt} onClose={() => { clearCart(); setShowReceipt(false); window.location.reload(); }} data={lastTrxData} outlet={user.outlet} />
    </div>
  );
}