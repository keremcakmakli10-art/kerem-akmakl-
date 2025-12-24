
import React, { useState } from 'react';
import { Vehicle, RentalRequest } from '../types';
import { 
  Search, 
  Filter, 
  Car, 
  Calendar, 
  Fuel, 
  Gauge, 
  ChevronRight, 
  X, 
  Phone, 
  User, 
  CheckCircle2, 
  ShieldCheck, 
  MessageCircle, 
  MapPin, 
  Clock, 
  Award, 
  Users, 
  Shield,
  Minus,
  Plus
} from 'lucide-react';

interface CustomerShowcaseProps {
  vehicles: Vehicle[];
  onAdminLogin: () => void;
  onSendRentalRequest: (request: RentalRequest) => void;
}

export const CustomerShowcase: React.FC<CustomerShowcaseProps> = ({ vehicles, onAdminLogin, onSendRentalRequest }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  
  // Rental Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [rentalHours, setRentalHours] = useState(1);

  const filteredVehicles = vehicles.filter(v => {
    const matchesSearch = (v.brand + ' ' + v.model).toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === 'All' || v.category === selectedCategory;
    return matchesSearch && matchesCat && v.totalStock > 0;
  });

  const handleRentRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle) return;

    const newRequest: RentalRequest = {
      id: crypto.randomUUID(),
      customerName,
      customerPhone,
      vehicleId: selectedVehicle.id,
      vehicleName: `${selectedVehicle.brand} ${selectedVehicle.model}`,
      hours: rentalHours,
      totalPrice: (selectedVehicle.price / 24) * rentalHours,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };

    onSendRentalRequest(newRequest);
    setShowSuccess(true);
    
    setTimeout(() => {
      setShowSuccess(false);
      setSelectedVehicle(null);
      setCustomerName('');
      setCustomerPhone('');
      setRentalHours(1);
    }, 3000);
  };

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80; // Navbar height
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const phoneNumber = "05421926068";
  const whatsappLink = `https://wa.me/905421926068`;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 scroll-smooth">
      {/* Navbar */}
      <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="bg-indigo-600 p-2 rounded-xl shadow-indigo-200 shadow-lg">
              <Car className="text-white w-6 h-6" />
            </div>
            <span className="text-2xl font-black tracking-tighter text-slate-800">AUTO<span className="text-indigo-600">PREMIUM</span></span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-600">
            <button onClick={() => scrollToSection('filomuz')} className="hover:text-indigo-600 transition-colors">Araç Filomuz</button>
            <button onClick={() => scrollToSection('hakkimizda')} className="hover:text-indigo-600 transition-colors">Hakkımızda</button>
            <button onClick={() => scrollToSection('iletisim')} className="hover:text-indigo-600 transition-colors">İletişim</button>
            <button onClick={onAdminLogin} className="bg-slate-100 px-4 py-2 rounded-full hover:bg-slate-200 transition-all text-slate-700">Yönetici Girişi</button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header className="relative bg-slate-900 py-32 px-4 overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <img src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1920&q=80" className="w-full h-full object-cover" alt="Hero bg" />
        </div>
        <div className="max-w-4xl mx-auto relative z-10 text-center text-white">
          <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">Hayalindeki Sürüşü <br /><span className="text-indigo-400">Bugün Keşfet</span></h1>
          <p className="text-slate-300 text-lg mb-10 max-w-2xl mx-auto">Türkiye'nin en seçkin araç koleksiyonuyla konfor ve performansı bir arada yaşayın.</p>
          <button onClick={() => scrollToSection('filomuz')} className="bg-indigo-600 hover:bg-indigo-700 text-white px-10 py-4 rounded-2xl font-black shadow-2xl transition-all">Araçları İncele</button>
        </div>
      </header>

      {/* Car List */}
      <section id="filomuz" className="max-w-7xl mx-auto px-4 py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-slate-800 mb-4">Güncel Araç Filomuz</h2>
          <p className="text-slate-500 font-medium">Sizin için seçtiğimiz en yeni modeller ve fırsatlar.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredVehicles.map(vehicle => (
            <div key={vehicle.id} className="group bg-white rounded-[2rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-slate-100 flex flex-col">
              <div className="relative h-64 overflow-hidden">
                <img src={vehicle.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={vehicle.model} />
                <div className="absolute bottom-4 right-4 bg-indigo-600 text-white px-4 py-2 rounded-2xl font-black shadow-lg">
                  {new Intl.NumberFormat('tr-TR').format(vehicle.price)} TL <span className="text-[10px] font-normal opacity-70">/ GÜN</span>
                </div>
              </div>
              <div className="p-8">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-black text-slate-800">{vehicle.brand} {vehicle.model}</h3>
                    <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">{vehicle.category}</span>
                  </div>
                  <div className="bg-slate-100 px-3 py-1 rounded-full text-xs font-bold text-slate-600">{vehicle.year}</div>
                </div>
                <button onClick={() => setSelectedVehicle(vehicle)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-indigo-600 transition-all shadow-xl shadow-slate-100">Hemen Kirala</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Hakkımızda Section */}
      <section id="hakkimizda" className="bg-white py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <img src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80" className="rounded-3xl shadow-xl h-64 w-full object-cover" alt="About 1" />
                <img src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=600&q=80" className="rounded-3xl shadow-xl h-64 w-full object-cover mt-8" alt="About 2" />
              </div>
              <div className="absolute -bottom-6 -right-6 bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-2xl hidden md:block">
                <div className="text-4xl font-black mb-1">15+</div>
                <div className="text-sm font-bold opacity-80 uppercase tracking-widest">Yıllık Tecrübe</div>
              </div>
            </div>
            
            <div className="space-y-8">
              <div>
                <h3 className="text-xs font-black text-indigo-600 uppercase tracking-[0.3em] mb-4">Vizyonumuz & Mirasımız</h3>
                <h2 className="text-4xl md:text-5xl font-black text-slate-800 leading-tight">Mükemmeliyet Yolunda <br /> <span className="text-indigo-600">Kesintisiz Hizmet</span></h2>
              </div>
              <p className="text-slate-600 leading-relaxed text-lg">
                AutoPremium olarak, Urfa Karaköprü merkezli ofisimizde uzun yıllardır lüks araç kiralama sektöründe standartları belirliyoruz. Müşterilerimize sadece bir araç değil, kusursuz bir deneyim sunmayı amaçlıyoruz. 
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex gap-4">
                  <div className="bg-indigo-50 p-3 rounded-2xl h-fit">
                    <Award className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">En İyi Fiyat</h4>
                    <p className="text-sm text-slate-500">Piyasadaki en rekabetçi fiyat garantisi.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="bg-indigo-50 p-3 rounded-2xl h-fit">
                    <Users className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800">7/24 Destek</h4>
                    <p className="text-sm text-slate-500">Her an yanınızdayız, kesintisiz çözüm.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* İletişim section */}
      <section id="iletisim" className="bg-slate-50 py-24 px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-slate-800 mb-4">Bize Ulaşın</h2>
            <p className="text-slate-500 font-medium">Hızlı kiralama ve destek için aşağıdaki kanalları kullanabilirsiniz.</p>
          </div>
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
             <div className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl transition-all">
               <Phone className="mx-auto mb-6 text-indigo-600 w-10 h-10" /> 
               <h4 className="font-black text-xl mb-2">Telefon</h4> 
               <p className="text-slate-600 font-bold text-lg">{phoneNumber}</p> 
             </div>
             <div className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl transition-all border-b-4 border-b-green-500">
               <MessageCircle className="mx-auto mb-6 text-green-500 w-10 h-10" /> 
               <h4 className="font-black text-xl mb-2">WhatsApp</h4> 
               <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="bg-green-500 text-white px-6 py-2 rounded-xl font-bold inline-block mt-2">Hemen Yazın</a> 
             </div>
             <div className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl transition-all">
               <MapPin className="mx-auto mb-6 text-red-500 w-10 h-10" /> 
               <h4 className="font-black text-xl mb-2">Konum</h4> 
               <p className="text-slate-600 font-bold">Urfa, Karaköprü</p> 
             </div>
          </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-xl">
              <Car className="text-white w-5 h-5" />
            </div>
            <span className="text-xl font-black tracking-tighter">AUTOPREMIUM</span>
          </div>
          <div className="flex gap-8 text-sm font-bold text-slate-400">
            <button onClick={() => scrollToSection('filomuz')} className="hover:text-white transition-colors">Filomuz</button>
            <button onClick={() => scrollToSection('hakkimizda')} className="hover:text-white transition-colors">Hakkımızda</button>
            <button onClick={() => scrollToSection('iletisim')} className="hover:text-white transition-colors">İletişim</button>
          </div>
          <p className="text-slate-500 text-xs">© 2024 AutoPremium. Tüm hakları saklıdır.</p>
        </div>
      </footer>

      {/* Floating WhatsApp */}
      <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="fixed bottom-8 right-8 bg-green-500 text-white p-4 rounded-full shadow-2xl z-50 animate-bounce transition-transform hover:scale-110"><MessageCircle size={32} /></a>

      {/* Rental Modal */}
      {selectedVehicle && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col md:flex-row animate-in zoom-in-95">
            <div className="md:w-1/2 bg-slate-100 relative min-h-[300px]">
              <img src={selectedVehicle.imageUrl} className="w-full h-full object-cover" alt="Selected" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <div className="absolute bottom-6 left-6 text-white">
                <h3 className="text-2xl font-black">{selectedVehicle.brand} {selectedVehicle.model}</h3>
                <p className="text-sm opacity-80">{selectedVehicle.year} - {selectedVehicle.category}</p>
              </div>
            </div>
            
            <div className="p-8 md:w-1/2 relative">
              <button onClick={() => setSelectedVehicle(null)} className="absolute top-4 right-4 p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors">
                <X className="w-6 h-6" />
              </button>

              {showSuccess ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-green-600 mb-6">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 mb-2">Talebiniz Alındı!</h3>
                  <p className="text-slate-500 text-sm">Galeri sahibimiz kiralama sürenizi inceleyip size dönecektir.</p>
                </div>
              ) : (
                <form onSubmit={handleRentRequest} className="space-y-4">
                  <div className="mb-6">
                    <h4 className="text-xl font-black text-slate-800">Kiralama Formu</h4>
                    <p className="text-xs text-slate-500">Lütfen bilgileri ve süreyi seçiniz.</p>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Adınız Soyadınız</label>
                    <input required type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Örn: Ahmet Yılmaz" />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Telefon</label>
                    <input required type="tel" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="05XX XXX XX XX" />
                  </div>

                  {/* Rental Hours Control */}
                  <div className="space-y-2 mt-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Kiralama Süresi (Saat)</label>
                    <div className="flex items-center justify-between bg-slate-50 p-1 rounded-2xl border border-slate-100">
                       <button 
                         type="button"
                         onClick={() => setRentalHours(Math.max(1, rentalHours - 1))}
                         className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm text-slate-600 hover:text-indigo-600 transition-colors"
                       >
                         <Minus className="w-5 h-5" />
                       </button>
                       <div className="flex flex-col items-center">
                         <span className="text-2xl font-black text-slate-800">{rentalHours}</span>
                         <span className="text-[10px] font-bold text-slate-400 uppercase">SAAT</span>
                       </div>
                       <button 
                         type="button"
                         onClick={() => setRentalHours(rentalHours + 1)}
                         className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm text-slate-600 hover:text-indigo-600 transition-colors"
                       >
                         <Plus className="w-5 h-5" />
                       </button>
                    </div>
                  </div>

                  <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100 mt-2">
                     <div className="flex justify-between items-center text-indigo-900">
                        <span className="text-xs font-bold uppercase">Tahmini Tutar:</span>
                        <span className="text-xl font-black">{Math.round((selectedVehicle.price / 24) * rentalHours).toLocaleString('tr-TR')} TL</span>
                     </div>
                  </div>

                  <button type="submit" className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100">
                    Rezervasyon Talebi Gönder
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
