// file: apps/web/src/components/ReceiptModal.tsx
import React from 'react';
import { formatCurrency } from '../lib/utils';

export default function ReceiptModal({ isOpen, onClose, data, outlet }: { isOpen: boolean, onClose: () => void, data: any, outlet: any }) {
  if (!isOpen || !data) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/90 flex items-center justify-center p-4 z-[20000] print:p-0">
      <div className="flex flex-col items-center">
        {/* AREA STRUK */}
        <div id="receipt-area" className={`bg-white p-6 shadow-2xl text-black font-mono text-[11px] leading-tight ${outlet?.receiptSize === '80mm' ? 'w-[80mm]' : 'w-[58mm]'} print:w-full`}>
          
          {/* HEADER STRUK DARI DATABASE */}
          <div className="text-center mb-6">
            <div className="text-3xl mb-1">🍴</div>
            <h2 className="font-bold text-sm uppercase">{outlet?.name || 'NEXPOS SYSTEM'}</h2>
            <p className="text-[9px] leading-tight">{outlet?.address || 'Alamat Belum Diatur'}</p>
            {outlet?.phone && <p className="text-[9px]">Telp: {outlet.phone}</p>}
          </div>

          <div className="border-b border-dashed mb-4 pb-2 text-[9px]">
            <p>No: {data.invoiceNumber}</p>
            <p>Tgl: {new Date().toLocaleString('id-ID')}</p>
            <p>Kasir: {data.userName}</p>
            {data.tableNumber && <p className="font-bold">MEJA: {data.tableNumber}</p>}
          </div>

          <table className="w-full mb-4">
            <tbody>
              {data.items.map((item: any, idx: number) => (
                <tr key={idx}>
                  <td className="py-1">
                    <div className="font-bold text-[10px]">{item.name}</div>
                    {item.note && <div className="text-[8px] italic">-{item.note}</div>}
                    <div className="text-[9px]">{item.quantity} x {formatCurrency(item.price)}</div>
                  </td>
                  <td className="text-right align-top py-1 font-bold">{formatCurrency(item.price * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-dashed pt-2 space-y-1">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(data.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Pajak ({(outlet?.taxRate * 100).toFixed(0)}%)</span>
              <span>{formatCurrency(data.taxAmount)}</span>
            </div>
            <div className="flex justify-between font-bold text-sm border-t border-black mt-1 pt-1 uppercase">
              <span>TOTAL</span>
              <span>{formatCurrency(data.total)}</span>
            </div>
          </div>

          <div className="mt-8 text-center border-t border-dashed pt-4">
            <p className="text-[9px] italic">{outlet?.footerMessage || 'Terima Kasih'}</p>
            <p className="text-[7px] mt-4 opacity-30 tracking-widest uppercase">NexPOS Cloud System</p>
          </div>
        </div>

        {/* TOMBOL */}
        <div className="mt-8 flex gap-3 print:hidden">
          <button onClick={onClose} className="bg-white/20 hover:bg-white/30 text-white px-8 py-4 rounded-3xl font-black transition-all">
            SELESAI & TUTUP
          </button>
          <button onClick={() => window.print()} className="bg-blue-600 text-white px-10 py-4 rounded-3xl font-black shadow-xl active:scale-95 transition-all">
            CETAK STRUK
          </button>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * { visibility: hidden; background: white !important; }
          #receipt-area, #receipt-area * { visibility: visible; }
          #receipt-area { position: absolute; left: 0; top: 0; box-shadow: none !important; border: none !important; }
        }
      `}} />
    </div>
  );
}