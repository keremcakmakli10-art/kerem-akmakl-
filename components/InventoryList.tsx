import React, { useState, useRef, useMemo } from 'react';
import { Vehicle } from '../types';
import { 
  Search, 
  Filter, 
  Tag, 
  Settings, 
  X, 
  Minus, 
  Plus, 
  ShoppingBag, 
  Camera, 
  FileText, 
  Calendar,
  Download,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';

interface InventoryListProps {
  vehicles: Vehicle[];
  onUpdateStock: (vehicleId: string, colorName: string, change: number) => void;
  onUpdatePhoto: (vehicleId: string, newImageUrl: string) => void;
}

const COLORS = ['#4f46e5', '#7c3aed', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export const InventoryList: React.FC<InventoryListProps> = ({ vehicles, onUpdateStock, onUpdatePhoto }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);

  // Report States
  const [showReport, setShowReport] = useState(false);
  const [reportStartDate, setReportStartDate] = useState('');
  const [reportEndDate, setReportEndDate] = useState('');
  const [reportCategory, setReportCategory] = useState('All');

  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch = 
      v.brand.toLowerCase().includes(searchTerm.toLowerCase()) || 
      v.model.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || v.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handlePhotoClick = (vehicleId: string) => {
    setEditingPhotoId(vehicleId);
    setTimeout(() => {
        fileInputRef.current?.click();
    }, 0);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingPhotoId) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdatePhoto(editingPhotoId, reader.result as string);
        setEditingPhotoId(null);
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  // Report Data Calculation
  const reportData = useMemo(() => {
    return vehicles.filter(v => {
      const vehicleDate = new Date(v.createdAt).getTime();
      const start = reportStartDate ? new Date(reportStartDate).getTime() : 0;
      const end = reportEndDate ? new Date(reportEndDate).getTime() : Infinity;
      const matchesDate = vehicleDate >= start && vehicleDate <= end;
      const matchesCategory = reportCategory === 'All' || v.category === reportCategory;
      return matchesDate && matchesCategory;
    });
  }, [vehicles, reportStartDate, reportEndDate, reportCategory]);

  const reportStats = useMemo(() => {
    const totalItems = reportData.reduce((sum, v) => sum + v.totalStock, 0);
    const totalValue = reportData.reduce((sum, v) => sum + (v.price * v.totalStock), 0);
    
    const brandDistribution = reportData.reduce((acc, curr) => {
      const existing = acc.find(a => a.name === curr.brand);
      if (existing) existing.value += curr.totalStock;
      else acc.push({ name: curr.brand, value: curr.totalStock });
      return acc;
    }, [] as { name: string, value: number }[]);

    const categoryDistribution = reportData.reduce((acc, curr) => {
      const existing = acc.find(a => a.name === curr.category);
      if (existing) existing.value += curr.totalStock;
      else acc.push({ name: curr.category, value: curr.totalStock });
      return acc;
    }, [] as { name: string, value: number }[]);

    return { totalItems, totalValue, brandDistribution, categoryDistribution };
  }, [reportData]);

  return (
    <div className="space-y-6 animate-fade-in">
      <input 
        type="file" 
        accept="image/*" 
        ref={fileInputRef} 
        className="hidden" 
        onChange={handleFileChange}
      />

      {/* Control Bar */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1 flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Marka veya model ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="text-slate-400 w-5 h-5" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white"
            >
              <option value="All">Tüm Kasalar</option>
              <option value="Sedan">Sedan</option>
              <option value="SUV">SUV</option>
              <option value="Hatchback">Hatchback</option>
              <option value="Coupe">Coupe</option>
            </select>
          </div>
        </div>
        
        <button 
          onClick={() => setShowReport(true)}
          className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 font-bold shadow-lg shadow-indigo-200"
        >
          <FileText className="w-5 h-5" /> Detaylı Stok Raporu
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredVehicles.length === 0 ? (
          <div className="col-span-full text-center py-20 text-slate-500 bg-white rounded-2xl border border-dashed border-slate-300">
            Kriterlere uygun araç bulunamadı.
          </div>
        ) : (
          filteredVehicles.map((vehicle) => (
            <div key={vehicle.id} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow group flex flex-col">
              <div className="relative h-48 bg-slate-200 overflow-hidden">
                <img 
                  src={vehicle.imageUrl} 
                  alt={`${vehicle.brand} ${vehicle.model}`} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-2 right-2 bg-white/90 backdrop-blur px-2 py-1 rounded text-xs font-bold text-slate-800 shadow-sm z-10">
                  {vehicle.year}
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePhotoClick(vehicle.id);
                  }}
                  className="absolute bottom-2 right-2 bg-black/50 hover:bg-blue-600 text-white p-2 rounded-full backdrop-blur-sm transition-colors opacity-0 group-hover:opacity-100 z-10"
                  title="Fotoğrafı Değiştir"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>
              
              <div className="p-4 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-bold text-slate-800 text-lg">{vehicle.brand} {vehicle.model}</h3>
                    <p className="text-xs text-slate-500 uppercase tracking-wide">{vehicle.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-blue-600">
                      {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(vehicle.price)}
                    </p>
                  </div>
                </div>

                <p className="text-slate-600 text-xs mb-4 line-clamp-2 h-8">
                  {vehicle.description || "Açıklama yok."}
                </p>

                <div className="bg-slate-50 p-3 rounded-lg mb-4 flex-1">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold text-slate-600">Stok Durumu</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      vehicle.totalStock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      Toplam: {vehicle.totalStock}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {vehicle.stockByColor.map((stock, idx) => (
                      <div key={idx} className="flex items-center gap-1 bg-white border border-slate-200 px-2 py-1 rounded text-xs text-slate-600">
                        <Tag className="w-3 h-3 text-slate-400" />
                        <span>{stock.colorName}: <b>{stock.quantity}</b></span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <button 
                  onClick={() => setSelectedVehicle(vehicle)}
                  className="w-full mt-auto py-2 bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Settings className="w-4 h-4" /> Stok Yönetimi
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* DETAILED REPORT MODAL */}
      {showReport && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={() => setShowReport(false)}></div>
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-indigo-50/50">
              <div>
                <h2 className="text-2xl font-black text-slate-800 flex items-center gap-2">
                  <BarChart3 className="w-7 h-7 text-indigo-600" /> Stok Analiz Raporu
                </h2>
                <p className="text-slate-500 text-sm">Belirlenen kriterlere göre envanter performansı.</p>
              </div>
              <div className="flex gap-2">
                <button className="p-2 hover:bg-white rounded-lg border border-slate-200 text-slate-600 transition-colors">
                  <Download className="w-5 h-5" />
                </button>
                <button onClick={() => setShowReport(false)} className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-500 transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Report Filters */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-indigo-500" /> Başlangıç Tarihi
                  </label>
                  <input 
                    type="date" 
                    value={reportStartDate}
                    onChange={(e) => setReportStartDate(e.target.value)}
                    className="w-full px-4 py-2 bg-indigo-50/30 border border-indigo-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-indigo-900 font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-indigo-500" /> Bitiş Tarihi
                  </label>
                  <input 
                    type="date" 
                    value={reportEndDate}
                    onChange={(e) => setReportEndDate(e.target.value)}
                    className="w-full px-4 py-2 bg-indigo-50/30 border border-indigo-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-indigo-900 font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                    <Filter className="w-3 h-3 text-indigo-500" /> Kategori
                  </label>
                  <select 
                    value={reportCategory}
                    onChange={(e) => setReportCategory(e.target.value)}
                    className="w-full px-4 py-2 bg-indigo-50/30 border border-indigo-100 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none text-indigo-900 font-medium"
                  >
                    <option value="All">Tüm Kategoriler</option>
                    <option value="Sedan">Sedan</option>
                    <option value="SUV">SUV</option>
                    <option value="Hatchback">Hatchback</option>
                    <option value="Coupe">Coupe</option>
                  </select>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-indigo-600 p-6 rounded-2xl text-white shadow-lg shadow-indigo-100 transition-transform hover:scale-[1.02]">
                  <p className="text-indigo-100 text-xs font-bold uppercase tracking-widest mb-1">Filtrelenen Stok</p>
                  <h3 className="text-4xl font-black">{reportStats.totalItems} <span className="text-lg font-normal opacity-70">Adet</span></h3>
                </div>
                <div className="bg-violet-600 p-6 rounded-2xl text-white shadow-lg shadow-violet-100 transition-transform hover:scale-[1.02]">
                  <p className="text-violet-100 text-xs font-bold uppercase tracking-widest mb-1">Envanter Değeri</p>
                  <h3 className="text-3xl font-black">
                    {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(reportStats.totalValue)}
                  </h3>
                </div>
                <div className="bg-slate-900 p-6 rounded-2xl text-white shadow-lg shadow-slate-200 transition-transform hover:scale-[1.02]">
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-1">Model Çeşitliliği</p>
                  <h3 className="text-4xl font-black">{new Set(reportData.map(v => v.model)).size} <span className="text-lg font-normal opacity-70">Model</span></h3>
                </div>
              </div>

              {/* Data Visualization */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-6 border border-slate-100 rounded-3xl shadow-sm">
                  <h4 className="text-sm font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-indigo-500" /> Marka Bazlı Stok Dağılımı
                  </h4>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={reportStats.brandDistribution}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip 
                          contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                          {reportStats.brandDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-6 border border-slate-100 rounded-3xl shadow-sm">
                  <h4 className="text-sm font-bold text-slate-800 mb-6 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-violet-500" /> Kasa Tipi Analizi
                  </h4>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={reportStats.categoryDistribution}
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {reportStats.categoryDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex flex-wrap justify-center gap-4 mt-2">
                    {reportStats.categoryDistribution.map((c, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                        <span className="text-xs text-slate-600 font-medium">{c.name}: {c.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Data Table Preview */}
              <div className="bg-white border border-slate-100 rounded-3xl shadow-sm overflow-hidden">
                <div className="px-6 py-4 bg-indigo-50/30 border-b border-slate-100 flex justify-between items-center">
                  <h4 className="text-sm font-bold text-slate-800">Rapor Detay Listesi</h4>
                  <span className="text-xs text-indigo-600 font-bold bg-indigo-100 px-2 py-1 rounded-full">{reportData.length} araç listelendi</span>
                </div>
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-black">
                    <tr>
                      <th className="px-6 py-3">Kayıt Tarihi</th>
                      <th className="px-6 py-3">Araç</th>
                      <th className="px-6 py-3">Toplam Fiyat</th>
                      <th className="px-6 py-3 text-center">Mevcut Stok</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {reportData.map(v => (
                      <tr key={v.id} className="text-sm hover:bg-indigo-50/20 transition-colors">
                        <td className="px-6 py-3 text-slate-500">{new Date(v.createdAt).toLocaleDateString('tr-TR')}</td>
                        <td className="px-6 py-3 font-bold text-slate-700">{v.brand} {v.model}</td>
                        <td className="px-6 py-3 font-bold text-indigo-700">
                          {(v.price * v.totalStock).toLocaleString('tr-TR')} TL
                        </td>
                        <td className="px-6 py-3 text-center">
                          <span className="bg-slate-100 px-2 py-1 rounded-md font-black text-slate-700">{v.totalStock}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-white border-t border-slate-100 flex justify-center">
              <button 
                onClick={() => setShowReport(false)}
                className="px-8 py-2 bg-slate-100 text-slate-700 rounded-full font-bold hover:bg-slate-200 transition-colors"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Existing Stock Management Modal */}
      {selectedVehicle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setSelectedVehicle(null)}
          ></div>
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold text-slate-800">Stok İşlemleri</h3>
                <p className="text-sm text-slate-500">{selectedVehicle.brand} {selectedVehicle.model} ({selectedVehicle.year})</p>
              </div>
              <button 
                onClick={() => setSelectedVehicle(null)}
                className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg flex items-center gap-3 text-blue-800 mb-6">
                 <ShoppingBag className="w-5 h-5" />
                 <p className="text-sm font-medium">Bir araç satıldığında ilgili rengin stok adedini düşürün.</p>
              </div>

              <div className="space-y-3">
                {selectedVehicle.stockByColor.map((stock, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:border-blue-200 transition-colors bg-white">
                    <div className="flex items-center gap-2">
                       <div className="w-3 h-3 rounded-full bg-slate-300"></div>
                       <span className="font-medium text-slate-700">{stock.colorName}</span>
                    </div>
                    
                    <div className="flex items-center gap-4">
                       <span className={`font-bold ${stock.quantity === 0 ? 'text-red-500' : 'text-slate-800'}`}>
                         {stock.quantity} Adet
                       </span>
                       <div className="flex items-center gap-1">
                         <button 
                           disabled={stock.quantity === 0}
                           onClick={() => onUpdateStock(selectedVehicle.id, stock.colorName, -1)}
                           className="p-1.5 bg-red-100 text-red-600 rounded-md hover:bg-red-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                           title="Satış Yap (Azalt)"
                         >
                           <Minus className="w-4 h-4" />
                         </button>
                         <button 
                           onClick={() => onUpdateStock(selectedVehicle.id, stock.colorName, 1)}
                           className="p-1.5 bg-green-100 text-green-600 rounded-md hover:bg-green-200 transition-colors"
                           title="Stok Ekle (Artır)"
                         >
                           <Plus className="w-4 h-4" />
                         </button>
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="p-4 bg-slate-50 border-t border-slate-100 text-center">
              <button 
                onClick={() => setSelectedVehicle(null)}
                className="text-sm font-semibold text-slate-600 hover:text-slate-800"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};