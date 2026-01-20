// file: apps/web/src/App.tsx
import React, { useState, useEffect } from 'react';
import POSPage from './pages/POSPage';
import InventoryPage from './pages/InventoryPage';
import ReportPage from './pages/ReportPage';
import TablePage from './pages/TablePage';
import CustomerPage from './pages/CustomerPage';
import ShiftPage from './pages/ShiftPage';
import EmployeePage from './pages/EmployeePage';
import OutletPage from './pages/OutletPage';
import LoginPage from './pages/LoginPage';

type Page = 'POS' | 'TABLES' | 'INVENTORY' | 'REPORTS' | 'CUSTOMERS' | 'SHIFTS' | 'EMPLOYEES' | 'OUTLETS';

export default function App() {
  // AMBIL DATA USER DARI PENYIMPANAN BROWSER (Agar tidak hilang saat refresh)
  const savedUser = localStorage.getItem('nexpos_user');
  const [user, setUser] = useState<any>(savedUser ? JSON.parse(savedUser) : null);
  const [currentPage, setCurrentPage] = useState<Page>('POS');

  // Fungsi Simpan Login
  const handleLoginSuccess = (u: any) => {
    localStorage.setItem('nexpos_user', JSON.stringify(u));
    setUser(u);
  };

  // Fungsi Logout
  const handleLogout = () => {
    if(window.confirm("Keluar dari sistem?")) {
        localStorage.removeItem('nexpos_user');
        setUser(null);
    }
  };

  if (!user) return <LoginPage onLoginSuccess={handleLoginSuccess} />;

  const isOwner = user.role === 'OWNER' || user.role === 'ADMIN';

  return (
    <div className="flex h-screen overflow-hidden font-sans text-slate-800 bg-gray-100">
      <div className="w-20 bg-slate-900 flex flex-col items-center py-6 gap-5 text-white shadow-2xl z-50">
        <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center font-black text-xl mb-4">
          {user.name?.charAt(0)}
        </div>
        
        <button onClick={() => setCurrentPage('POS')} className={`p-3 rounded-2xl ${currentPage === 'POS' ? 'bg-blue-600 shadow-lg' : 'text-slate-400'}`}>🛒</button>
        <button onClick={() => setCurrentPage('TABLES')} className={`p-3 rounded-2xl ${currentPage === 'TABLES' ? 'bg-blue-600 shadow-lg' : 'text-slate-400'}`}>🪑</button>
        <button onClick={() => setCurrentPage('SHIFTS')} className={`p-3 rounded-2xl ${currentPage === 'SHIFTS' ? 'bg-blue-600 shadow-lg' : 'text-slate-400'}`}>🔑</button>
        <button onClick={() => setCurrentPage('CUSTOMERS')} className={`p-3 rounded-2xl ${currentPage === 'CUSTOMERS' ? 'bg-blue-600 shadow-lg' : 'text-slate-400'}`}>👤</button>

        <div className="w-8 h-[1px] bg-slate-800 my-2"></div>

        {isOwner && (
          <>
            <button onClick={() => setCurrentPage('INVENTORY')} className={`p-3 rounded-2xl ${currentPage === 'INVENTORY' ? 'bg-blue-600' : 'text-slate-400'}`}>📦</button>
            <button onClick={() => setCurrentPage('REPORTS')} className={`p-3 rounded-2xl ${currentPage === 'REPORTS' ? 'bg-blue-600' : 'text-slate-400'}`}>📊</button>
            <button onClick={() => setCurrentPage('OUTLETS')} className={`p-3 rounded-2xl ${currentPage === 'OUTLETS' ? 'bg-blue-600' : 'text-slate-400'}`}>🏠</button>
            <button onClick={() => setCurrentPage('EMPLOYEES')} className={`p-3 rounded-2xl ${currentPage === 'EMPLOYEES' ? 'bg-blue-600' : 'text-slate-400'}`}>🛡️</button>
          </>
        )}

        <button onClick={handleLogout} className="mt-auto p-3 text-red-400 hover:bg-red-500/10 rounded-2xl transition-all">🚪</button>
      </div>

      <div className="flex-1 overflow-hidden relative">
        <div className="absolute top-6 right-8 z-10">
            <span className="bg-white border border-slate-200 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-400">
                📍 {user.outlet?.name || 'Pusat'}
            </span>
        </div>

        <div className="h-full">
          {currentPage === 'POS' && <POSPage user={user} />}
          {currentPage === 'TABLES' && <TablePage user={user} />}
          {currentPage === 'SHIFTS' && <ShiftPage user={user} />}
          {currentPage === 'CUSTOMERS' && <CustomerPage user={user} />}
          {currentPage === 'INVENTORY' && <InventoryPage user={user} />}
          {currentPage === 'REPORTS' && <ReportPage user={user} />}
          {currentPage === 'OUTLETS' && <OutletPage user={user} />}
          {currentPage === 'EMPLOYEES' && <EmployeePage user={user} />}
        </div>
      </div>
    </div>
  );
}