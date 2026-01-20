// file: apps/web/src/components/PaymentModal.tsx
import React, { useState, useEffect } from 'react';
import { useCartStore } from '../store/useCartStore';
import { formatCurrency } from '../lib/utils';

// Tambahkan totalPrice di sini
export default function PaymentModal({ isOpen, onClose, tableNumber, customerId, onSuccess, totalPrice }: { 
  isOpen: boolean, onClose: () => void, tableNumber: string, customerId: string, onSuccess: (data: any) => void, totalPrice: number 
}) {
  const { items } = useCartStore();
  const [method, setMethod] = useState('CASH');
  const [cashReceived, setCashReceived] = useState<string>("");
  const [change, setChange] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  
  // Gunakan totalPrice yang dikirim dari POSPage
  const total = totalPrice;

  useEffect(() => {
    const received = parseFloat(cashReceived) || 0;
    setChange(received - total);
  }, [cashReceived, total]);

  if (!isOpen) return null;

  const quickNominals = [total, 50000, 100000, 200000];

  const handleProses = async () => {
    if (method === 'CASH' && (parseFloat(cashReceived) < total)) {
        return alert("Uang kurang!");
    }

    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:3000/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          total: total,
          tableNumber: tableNumber,
          customerId: customerId,
          paymentMethod: method
        })
      });

      if (response.ok) {
        const result = await response.json();
        onSuccess({ ...result, items: items, paidAmount: parseFloat(cashReceived) || total, changeAmount: change });
      }
    } catch (error) {
      alert("Error koneksi");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[9999]">
      <div className="bg-white rounded-[40px] w-full max-w-2xl p-8 shadow-2xl border border-slate-100 flex gap-8">
        <div className="flex-1">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Tagihan (+ Pajak)</p>
            <h2 className="text-4xl font-black mb-8 text-blue-600">{formatCurrency(total)}</h2>

            <div className="grid grid-cols-3 gap-2 mb-8">
                {['CASH', 'QRIS', 'DEBIT'].map((m) => (
                    <button key={m} onClick={() => { setMethod(m); setCashReceived(""); }} className={`p-4 rounded-2xl border-2 font-black text-xs transition-all ${method === m ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-slate-50 border-slate-100 text-slate-400'}`}>{m}</button>
                ))}
            </div>

            {method === 'CASH' && (
                <div className="space-y-4">
                    <input 
                        type="number" 
                        className="w-full p-5 bg-slate-100 rounded-3xl text-2xl font-black outline-blue-600 border-none"
                        placeholder="Masukkan Uang Tunai..."
                        value={cashReceived}
                        onChange={(e) => setCashReceived(e.target.value)}
                        autoFocus
                    />
                    <div className="grid grid-cols-2 gap-2">
                        {quickNominals.map(nom => (
                            <button key={nom} onClick={() => setCashReceived(nom.toString())} className="p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50">
                                {nom === total ? 'Uang Pas' : formatCurrency(nom)}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>

        <div className="w-64 bg-slate-50 rounded-[35px] p-6 flex flex-col border border-slate-100">
            <div className="mb-auto space-y-4">
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 text-center">
                    <p className="text-[9px] font-black text-slate-400 uppercase">Meja</p>
                    <p className="text-sm font-black">{tableNumber || 'TAKE AWAY'}</p>
                </div>
                {method === 'CASH' && (
                    <div className={`p-4 rounded-2xl shadow-sm border text-center ${change >= 0 ? 'bg-green-50 border-green-100' : 'bg-white border-slate-100'}`}>
                        <p className="text-[9px] font-black text-slate-400 uppercase">Kembalian</p>
                        <p className={`text-xl font-black ${change >= 0 ? 'text-green-600' : 'text-slate-300'}`}>
                            {change >= 0 ? formatCurrency(change) : 'Rp 0'}
                        </p>
                    </div>
                )}
            </div>

            <div className="space-y-3 mt-6">
                <button onClick={onClose} className="w-full p-4 bg-white text-slate-400 rounded-2xl font-black text-xs">BATAL</button>
                <button 
                    disabled={isLoading || (method === 'CASH' && (!cashReceived || parseFloat(cashReceived) < total))}
                    onClick={handleProses} 
                    className="w-full p-5 bg-green-600 text-white rounded-3xl font-black text-lg shadow-lg active:scale-95 disabled:bg-slate-200 transition-all"
                >
                    KONFIRMASI
                </button>
            </div>
        </div>
      </div>
    </div>
  );
}