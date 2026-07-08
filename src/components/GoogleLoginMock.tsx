import React, { useState } from 'react';
import { LogIn, ShieldAlert, Chrome } from 'lucide-react';
import { User } from '../types';

interface GoogleLoginMockProps {
  onLoginSuccess: (user: User, token: string) => void;
  onClose: () => void;
}

export default function GoogleLoginMock({ onLoginSuccess, onClose }: GoogleLoginMockProps) {
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (email: string, name: string) => {
    setIsLoading(true);
    setError('');
    try {
      const response = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Kirishda xatolik yuz berdi');
      }

      onLoginSuccess(data.user, data.token);
    } catch (err: any) {
      setError(err.message || 'Serverga ulanishda xatolik');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail || !customName) {
      setError('Email va ism to\'ldirilishi shart');
      return;
    }
    if (!customEmail.includes('@')) {
      setError('Yaroqli email manzilini kiriting');
      return;
    }
    handleLogin(customEmail, customName);
  };

  const presetAccounts = [
    {
      name: 'Muhammadziyo (Admin)',
      email: 'egamqulovmuhammadziyo13@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      role: 'admin',
      desc: 'To\'liq tizim boshqaruvi (ADMIN_EMAIL)'
    },
    {
      name: 'Mijoz Demo',
      email: 'egamqulov793@gmail.com',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
      role: 'customer',
      desc: 'Mahsulot buyurtma qilish va sharh yozish'
    },
    {
      name: 'Asadbek Sotuvchi',
      email: 'seller@example.com',
      avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80',
      role: 'seller',
      desc: 'Buyurtmalar va mijozlar bilan suhbat (Sotuvchi)'
    },
    {
      name: 'Farrux Omborchi',
      email: 'warehouse@example.com',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
      role: 'warehouse',
      desc: 'Zaxiralar va ombor operatsiyalari (Omborchi)'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div 
        id="google-login-modal"
        className="w-full max-w-md overflow-hidden rounded-2xl bg-[#0B1E3D] border border-blue-900/50 shadow-2xl transition-all"
      >
        {/* Google Header */}
        <div className="bg-[#12294F] px-6 py-5 flex items-center gap-3 border-b border-blue-900/30">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-md">
            <Chrome className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              Google OAuth Login
            </h3>
            <p className="text-xs text-blue-300">Tizimga kirish uchun hisobni tanlang</p>
          </div>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 rounded-xl bg-red-900/30 border border-red-500/30 p-3 text-sm text-red-200 flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <p className="text-xs font-semibold uppercase tracking-wider text-blue-400/80 mb-3">Tavsiya etilgan test hisoblar:</p>
          
          <div className="space-y-2 mb-6">
            {presetAccounts.map((account) => (
              <button
                key={account.email}
                disabled={isLoading}
                onClick={() => handleLogin(account.email, account.name)}
                className="w-full flex items-center gap-3 rounded-xl bg-[#12294F]/50 hover:bg-blue-950/80 p-3 border border-blue-900/20 hover:border-blue-500/40 text-left transition-all group disabled:opacity-50"
              >
                <img 
                  src={account.avatar} 
                  alt={account.name} 
                  className="h-10 w-10 rounded-full border border-blue-900 object-cover" 
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-sm text-white group-hover:text-blue-300 transition-colors">
                      {account.name}
                    </p>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider bg-blue-900/60 text-blue-300 border border-blue-800">
                      {account.role}
                    </span>
                  </div>
                  <p className="text-xs text-blue-200 truncate">{account.email}</p>
                  <p className="text-[11px] text-yellow-500/80 truncate mt-0.5">{account.desc}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-blue-900/40"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[#0B1E3D] px-3 font-semibold text-blue-400">Yoki istalgan Google hisobi</span>
            </div>
          </div>

          <form onSubmit={handleSubmitCustom} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-blue-300 mb-1">Ismingiz</label>
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Masalan: Muhammadziyo"
                className="w-full rounded-xl bg-[#12294F] border border-blue-900/50 px-4 py-2.5 text-sm text-white placeholder-blue-300/40 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-blue-300 mb-1">Gmail manzilingiz</label>
              <input
                type="email"
                required
                value={customEmail}
                onChange={(e) => setCustomEmail(e.target.value)}
                placeholder="masalan@gmail.com"
                className="w-full rounded-xl bg-[#12294F] border border-blue-900/50 px-4 py-2.5 text-sm text-white placeholder-blue-300/40 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-300 transition-colors"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-950/50 transition-all disabled:opacity-50"
              >
                <LogIn className="h-4 w-4" />
                {isLoading ? 'Kirmoqda...' : 'Kirish'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
