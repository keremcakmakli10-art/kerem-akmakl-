
import React, { useState } from 'react';
import { User } from '../types';
import { Package, Lock, User as UserIcon, ArrowRight, AlertCircle, ShieldCheck, KeyRound, Database } from 'lucide-react';

interface LoginScreenProps {
  users: User[];
  onLogin: (user: User) => void;
  onInitializeAdmin?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ users, onLogin, onInitializeAdmin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const foundUser = users.find(u => u.username === username && u.password === password);
    if (foundUser) {
      setError('');
      onLogin(foundUser);
    } else {
      setError('Geçersiz kullanıcı adı veya şifre.');
    }
  };

  const isSystemEmpty = users.length === 0;

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 w-full">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden border border-white animate-fade-in">
        <div className="bg-indigo-600 p-10 text-center text-white relative overflow-hidden">
          <div className="bg-white w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl rotate-3 relative z-10">
            <Package className="w-12 h-12 text-indigo-600" />
          </div>
          <h1 className="text-3xl font-black mb-1 relative z-10">AutoStock <span className="text-indigo-200">AI</span></h1>
          <p className="opacity-80 text-sm font-medium relative z-10">Yönetim Paneline Giriş</p>
        </div>

        <div className="p-10">
          {isSystemEmpty ? (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4 text-amber-500">
                <Database className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">Veritabanı Hazır Değil</h3>
              <p className="text-sm text-slate-600 mb-4">Yeni Supabase veritabanınızda henüz hiç kullanıcı bulunmuyor.</p>
              
              <div className="bg-slate-50 p-4 rounded-2xl mb-6 text-left border border-slate-100">
                 <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest mb-2">Önemli Hatırlatma:</p>
                 <p className="text-xs text-slate-800 leading-relaxed italic">
                   "Eğer bu hatayı almaya devam ediyorsanız, Supabase SQL Editor kısmında tabloları oluşturan kodları çalıştırdığınızdan emin olun."
                 </p>
              </div>

              <button 
                onClick={onInitializeAdmin}
                className="w-full bg-amber-500 text-white py-4 rounded-2xl font-bold hover:bg-amber-600 transition-all shadow-lg flex items-center justify-center gap-2"
              >
                İlk Yöneticiyi Kaydet <ArrowRight className="w-5 h-5" />
              </button>
              <p className="text-[10px] text-slate-500 mt-4 font-bold uppercase tracking-tighter">
                Kayıt sonrası giriş: admin / admin123
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="bg-red-50 text-red-600 text-xs p-4 rounded-2xl flex items-center gap-2 border border-red-100 animate-in slide-in-from-top-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span className="font-bold">{error}</span>
                </div>
              )}
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-900 uppercase tracking-widest ml-1">Kullanıcı Adı</label>
                <div className="relative group">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors w-5 h-5" />
                  <input 
                    required 
                    type="text" 
                    value={username} 
                    onChange={(e) => setUsername(e.target.value)} 
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-900 font-medium placeholder:text-slate-400" 
                    placeholder="Kullanıcı adınız" 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-900 uppercase tracking-widest ml-1">Şifre</label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors w-5 h-5" />
                  <input 
                    required 
                    type="password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-slate-900 font-medium placeholder:text-slate-400" 
                    placeholder="••••••••" 
                  />
                </div>
              </div>

              <button type="submit" className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-xl">
                Oturum Aç <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
