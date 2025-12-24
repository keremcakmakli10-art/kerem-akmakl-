
import React, { useState, useEffect } from 'react';
import { Vehicle, AppView, User, RentalRequest } from './types';
import { Dashboard } from './components/Dashboard';
import { InventoryList } from './components/InventoryList';
import { VehicleForm } from './components/VehicleForm';
import { LoginScreen } from './components/LoginScreen';
import { UserManagement } from './components/UserManagement';
import { CustomerShowcase } from './components/CustomerShowcase';
import { RentalRequestsList } from './components/RentalRequestsList';
import { supabase } from './lib/supabase';
import { 
  LayoutDashboard, 
  Car, 
  PlusCircle, 
  Package, 
  Menu, 
  X, 
  Users, 
  LogOut, 
  Monitor,
  Bell,
  CheckCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  Copy,
  Database
} from 'lucide-react';

const NavItem = ({ targetView, currentView, onClick, icon: Icon, label, badge }: { 
  targetView: AppView, 
  currentView: AppView, 
  onClick: (v: AppView) => void, 
  icon: any, 
  label: string,
  badge?: number
}) => (
  <button
    onClick={() => onClick(targetView)}
    className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all relative ${
      currentView === targetView 
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
        : 'text-slate-600 hover:bg-slate-100'
    }`}
  >
    <Icon className="w-5 h-5" />
    <span className="font-bold text-sm">{label}</span>
    {badge ? (
      <span className="absolute right-3 top-1/2 -translate-y-1/2 bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full ring-2 ring-white">
        {badge}
      </span>
    ) : null}
  </button>
);

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('autostock_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [users, setUsers] = useState<User[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [rentalRequests, setRentalRequests] = useState<RentalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [view, setView] = useState<AppView>(() => {
    const savedUser = localStorage.getItem('autostock_current_user');
    return savedUser ? AppView.DASHBOARD : AppView.CUSTOMER_HOME;
  });

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notification, setNotification] = useState<{ id: string, message: string, type: 'info' | 'success' } | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const { data: userData, error: userError } = await supabase.from('users').select('*');
      
      if (userError) {
        throw new Error(userError.message);
      }

      const { data: vehicleData } = await supabase.from('vehicles').select('*').order('createdAt', { ascending: false });
      const { data: requestData } = await supabase.from('rental_requests').select('*').order('createdAt', { ascending: false });
      
      if (userData) setUsers(userData);
      if (vehicleData) setVehicles(vehicleData);
      if (requestData) setRentalRequests(requestData);
      
    } catch (error: any) {
      setFetchError(error.message || "Bağlantı kurulamadı.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('autostock_current_user', JSON.stringify(user));
    setView(AppView.DASHBOARD);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('autostock_current_user');
    setView(AppView.CUSTOMER_HOME);
    setIsMobileMenuOpen(false);
  };

  const handleInitializeAdmin = async () => {
    const defaultAdmin: User = {
      id: crypto.randomUUID(),
      username: 'admin',
      password: 'admin123',
      name: 'Sistem Yöneticisi',
      role: 'ADMIN'
    };

    const { data, error } = await supabase.from('users').insert([defaultAdmin]).select();
    if (error) {
      setNotification({ id: 'err', message: 'Kayıt Hatası: ' + error.message, type: 'info' });
    } else if (data) {
      setUsers([data[0]]);
      setNotification({
        id: 'init',
        message: 'Admin oluşturuldu. Giriş: admin / admin123',
        type: 'success'
      });
    }
    setTimeout(() => setNotification(null), 5000);
  };

  const handleUpdateStock = async (vehicleId: string, colorName: string, change: number) => {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    if (!vehicle) return;

    const newColors = vehicle.stockByColor.map(s => 
      s.colorName === colorName ? { ...s, quantity: Math.max(0, s.quantity + change) } : s
    );
    const newTotal = newColors.reduce((sum, c) => sum + c.quantity, 0);

    const { error } = await supabase
      .from('vehicles')
      .update({ stockByColor: newColors, totalStock: newTotal })
      .eq('id', vehicleId);

    if (!error) {
      setVehicles(prev => prev.map(v => 
        v.id === vehicleId ? { ...v, stockByColor: newColors, totalStock: newTotal } : v
      ));
    }
  };

  const handleRentalRequest = async (request: RentalRequest) => {
    const { data, error } = await supabase.from('rental_requests').insert([request]).select();
    if (!error && data) {
      setRentalRequests(prev => [data[0], ...prev]);
    }
  };

  const handleUpdateRentalStatus = async (id: string, status: RentalRequest['status']) => {
    const { error } = await supabase.from('rental_requests').update({ status }).eq('id', id);
    if (!error) setRentalRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
  };

  const handleDeleteRentalRequest = async (id: string) => {
    const { error } = await supabase.from('rental_requests').delete().eq('id', id);
    if (!error) setRentalRequests(prev => prev.filter(r => r.id !== id));
  };

  const handleAddVehicle = async (v: Vehicle) => {
    const { data, error } = await supabase.from('vehicles').insert([v]).select();
    if (!error && data) {
      setVehicles(prev => [data[0], ...prev]);
      setView(AppView.INVENTORY);
    }
  };

  if (loading && view !== AppView.CUSTOMER_HOME) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="font-bold text-slate-600">Sistem Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (fetchError && view !== AppView.CUSTOMER_HOME) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl max-w-2xl w-full text-center border border-red-100 animate-fade-in">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-800 mb-2">Supabase Tablo Hatası</h2>
          <p className="text-slate-500 text-sm mb-6">Görünüşe göre veritabanı tablolarınız henüz oluşturulmamış.</p>
          
          <div className="bg-slate-900 rounded-2xl p-6 text-left mb-6 overflow-hidden relative">
            <div className="flex justify-between items-center mb-4">
               <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Çözüm: SQL Editor'de Çalıştırın</span>
               <button 
                onClick={() => {
                  navigator.clipboard.writeText(`CREATE TABLE users (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), username TEXT UNIQUE, password TEXT, name TEXT, role TEXT DEFAULT 'STAFF', "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now());\nCREATE TABLE vehicles (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), brand TEXT, model TEXT, year INTEGER, price NUMERIC, category TEXT, description TEXT, "imageUrl" TEXT, "totalStock" INTEGER DEFAULT 0, "stockByColor" JSONB DEFAULT '[]'::jsonb, "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now());\nCREATE TABLE rental_requests (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), "customerName" TEXT, "customerPhone" TEXT, "vehicleId" UUID REFERENCES vehicles(id), "vehicleName" TEXT, hours INTEGER, "totalPrice" NUMERIC, status TEXT DEFAULT 'PENDING', "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT now());\nINSERT INTO users (username, password, name, role) VALUES ('admin', 'admin123', 'Sistem Yöneticisi', 'ADMIN');`);
                  alert("SQL Kodları kopyalandı!");
                }}
                className="flex items-center gap-2 text-[10px] font-bold text-white bg-indigo-600 px-3 py-1 rounded-lg hover:bg-indigo-500 transition-colors"
               >
                 <Copy className="w-3 h-3" /> Kodu Kopyala
               </button>
            </div>
            <pre className="text-xs text-slate-300 font-mono overflow-x-auto whitespace-pre">
{`-- Tabloları oluşturmak için bu kodu Supabase SQL Editor'e yapıştırın:
CREATE TABLE users (...);
CREATE TABLE vehicles (...);
CREATE TABLE rental_requests (...);
INSERT INTO users ...;`}
            </pre>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button 
              onClick={fetchData}
              className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
            >
              <RefreshCw className="w-5 h-5" /> Tabloları Kurdum, Tekrar Dene
            </button>
            <a 
              href="https://supabase.com/dashboard" 
              target="_blank" 
              className="flex-1 bg-slate-100 text-slate-700 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-200 transition-all"
            >
              <Database className="w-5 h-5" /> Supabase Paneline Git
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (view === AppView.CUSTOMER_HOME) {
    return <CustomerShowcase vehicles={vehicles} onAdminLogin={() => setView(AppView.LOGIN)} onSendRentalRequest={handleRentalRequest} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row relative">
      {notification && (
        <div className="fixed top-6 right-6 z-[200] animate-in slide-in-from-right-10 fade-in bg-white p-4 rounded-xl shadow-2xl border-l-4 border-indigo-600 flex items-center gap-3">
          <Bell className="text-indigo-600 w-5 h-5" />
          <p className="text-sm font-bold text-slate-800">{notification.message}</p>
          <button onClick={() => setNotification(null)}><X className="w-4 h-4 text-slate-400" /></button>
        </div>
      )}

      {(!currentUser || view === AppView.LOGIN) ? (
        <LoginScreen users={users} onLogin={handleLogin} onInitializeAdmin={handleInitializeAdmin} />
      ) : (
        <>
          <div className="md:hidden bg-white p-4 flex justify-between items-center shadow-sm z-20">
            <h1 className="text-xl font-black text-slate-800 flex items-center gap-2"><Package className="w-6 h-6 text-indigo-600" /> AutoStock</h1>
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>{isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}</button>
          </div>

          <aside className={`fixed md:relative inset-y-0 left-0 w-64 bg-white border-r border-slate-200 z-30 transform transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'} flex flex-col justify-between`}>
            <div className="p-6">
              <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2 mb-8"><Package className="w-8 h-8 text-indigo-600" /> AutoStock</h1>
              <nav className="space-y-2">
                <NavItem targetView={AppView.DASHBOARD} currentView={view} onClick={setView} icon={LayoutDashboard} label="Genel Bakış" />
                <NavItem targetView={AppView.RENTAL_REQUESTS} currentView={view} onClick={setView} icon={Bell} label="Talepler" badge={rentalRequests.filter(r => r.status === 'PENDING').length} />
                <NavItem targetView={AppView.INVENTORY} currentView={view} onClick={setView} icon={Car} label="Araç Filosu" />
                <NavItem targetView={AppView.ADD_VEHICLE} currentView={view} onClick={setView} icon={PlusCircle} label="Yeni Araç Ekle" />
                {currentUser.role === 'ADMIN' && <NavItem targetView={AppView.ADMIN_USERS} currentView={view} onClick={setView} icon={Users} label="Kullanıcılar" />}
                <div className="pt-8 border-t border-slate-100 mt-6"><NavItem targetView={AppView.CUSTOMER_HOME} currentView={view} onClick={setView} icon={Monitor} label="Siteye Dön" /></div>
              </nav>
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50/50">
               <div className="flex items-center gap-3 p-3 rounded-xl">
                 <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">{currentUser.name?.charAt(0)}</div>
                 <div className="flex-1 overflow-hidden"><p className="text-sm font-bold text-slate-800 truncate">{currentUser.name}</p><p className="text-[10px] text-slate-500 font-bold uppercase">{currentUser.role}</p></div>
               </div>
               <button onClick={handleLogout} className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-500 hover:text-red-600 transition-colors"><LogOut className="w-3 h-3" /> Çıkış Yap</button>
            </div>
          </aside>

          <main className="flex-1 p-4 md:p-8 overflow-y-auto">
            <div className="max-w-7xl mx-auto">
              {view === AppView.DASHBOARD && <Dashboard vehicles={vehicles} />}
              {view === AppView.RENTAL_REQUESTS && <RentalRequestsList requests={rentalRequests} onUpdateStatus={handleUpdateRentalStatus} onDeleteRequest={handleDeleteRentalRequest} />}
              {view === AppView.INVENTORY && <InventoryList vehicles={vehicles} onUpdateStock={handleUpdateStock} onUpdatePhoto={async (id, url) => {
                const { error } = await supabase.from('vehicles').update({ imageUrl: url }).eq('id', id);
                if (!error) setVehicles(v => v.map(x => x.id === id ? { ...x, imageUrl: url } : x));
              }} />}
              {view === AppView.ADD_VEHICLE && <VehicleForm onSave={handleAddVehicle} onCancel={() => setView(AppView.INVENTORY)} />}
              {view === AppView.ADMIN_USERS && currentUser.role === 'ADMIN' && <UserManagement users={users} onAddUser={async u => {
                const { data, error } = await supabase.from('users').insert([u]).select();
                if (!error && data) setUsers([...users, data[0]]);
              }} onUpdateUser={async u => {
                const { error } = await supabase.from('users').update(u).eq('id', u.id);
                if (!error) setUsers(users.map(x => x.id === u.id ? u : x));
              }} onDeleteUser={async id => {
                const { error } = await supabase.from('users').delete().eq('id', id);
                if (!error) setUsers(users.filter(u => u.id !== id));
              }} />}
            </div>
          </main>
        </>
      )}
    </div>
  );
};

export default App;
