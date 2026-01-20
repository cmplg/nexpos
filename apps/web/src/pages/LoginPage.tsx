// file: apps/web/src/pages/LoginPage.tsx
import React, { useState } from 'react';

export default function LoginPage({ onLoginSuccess }: { onLoginSuccess: (user: any) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Mencoba Login..."); // Cek di Console F12
    setIsLoading(true);

    try {
      const res = await fetch('http://localhost:3000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      if (res.ok) {
        const user = await res.json();
        console.log("Login Berhasil!", user);
        onLoginSuccess(user);
      } else {
        const errorData = await res.json();
        alert("Login Gagal: " + (errorData.message || "Username/Password salah"));
      }
    } catch (error) {
      console.error("Error saat fetch:", error);
      alert("Tidak bisa terhubung ke Server. Pastikan Backend sudah jalan!");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-slate-900">
      <form onSubmit={handleLogin} className="bg-white p-10 rounded-3xl shadow-2xl w-96 border border-slate-700">
        <h1 className="text-3xl font-black text-center mb-2 text-slate-800">NexPOS</h1>
        <p className="text-center text-slate-400 mb-8 text-sm">Silakan masuk ke akun Anda</p>
        
        <div className="space-y-4">
          <input 
            placeholder="Username" 
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-blue-500 text-slate-800"
            value={username} onChange={e => setUsername(e.target.value)}
            required
          />
          <input 
            type="password" placeholder="Password" 
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-blue-500 text-slate-800"
            value={password} onChange={e => setPassword(e.target.value)}
            required
          />
          <button 
            type="submit"
            disabled={isLoading}
            className={`w-full py-4 rounded-2xl font-black text-lg shadow-lg transition-all ${isLoading ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white active:scale-95'}`}
          >
            {isLoading ? "PROSES..." : "MASUK"}
          </button>
        </div>
      </form>
    </div>
  );
}