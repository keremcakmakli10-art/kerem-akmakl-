import React, { useState } from 'react';
import { Vehicle } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { analyzeStockInventory } from '../services/geminiService';
import { Loader2, Sparkles, TrendingUp, Car, AlertCircle, DollarSign } from 'lucide-react';

interface DashboardProps {
  vehicles: Vehicle[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export const Dashboard: React.FC<DashboardProps> = ({ vehicles }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);

  // Calculate Stats
  const totalCars = vehicles.reduce((sum, v) => sum + v.totalStock, 0);
  const totalValue = vehicles.reduce((sum, v) => sum + (v.price * v.totalStock), 0);
  const lowStockCount = vehicles.filter(v => v.totalStock < 10).length;

  // Prepare Data for Charts
  const brandData = vehicles.reduce((acc, curr) => {
    const existing = acc.find(item => item.name === curr.brand);
    if (existing) {
      existing.count += curr.totalStock;
    } else {
      acc.push({ name: curr.brand, count: curr.totalStock });
    }
    return acc;
  }, [] as { name: string, count: number }[]);

  const colorData = vehicles.reduce((acc, curr) => {
    curr.stockByColor.forEach(stock => {
      const existing = acc.find(item => item.name === stock.colorName);
      if (existing) {
        existing.value += stock.quantity;
      } else {
        acc.push({ name: stock.colorName, value: stock.quantity });
      }
    });
    return acc;
  }, [] as { name: string, value: number }[]);

  const handleAnalyze = async () => {
    setLoadingAnalysis(true);
    const result = await analyzeStockInventory(vehicles);
    setAnalysis(result);
    setLoadingAnalysis(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Toplam Araç</p>
            <h3 className="text-3xl font-bold text-slate-800">{totalCars}</h3>
          </div>
          <div className="p-3 bg-blue-50 rounded-full">
            <Car className="w-6 h-6 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Toplam Stok Değeri</p>
            <h3 className="text-3xl font-bold text-slate-800">
              {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(totalValue)}
            </h3>
          </div>
          <div className="p-3 bg-green-50 rounded-full">
            <DollarSign className="w-6 h-6 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">Kritik Stok (10 altı)</p>
            <h3 className="text-3xl font-bold text-slate-800">{lowStockCount}</h3>
          </div>
          <div className="p-3 bg-orange-50 rounded-full">
            <AlertCircle className="w-6 h-6 text-orange-600" />
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" /> Marka Dağılımı
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={brandData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Renk Dağılımı</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={colorData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {colorData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI Analysis Section */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-xl font-bold text-indigo-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" /> AI Stok Danışmanı
            </h3>
            <p className="text-indigo-700 text-sm mt-1">
              Mevcut stoğunuzu analiz edin ve iyileştirme önerileri alın.
            </p>
          </div>
          <button
            onClick={handleAnalyze}
            disabled={loadingAnalysis}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center gap-2 shadow-md"
          >
            {loadingAnalysis ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loadingAnalysis ? 'Analiz Ediliyor...' : 'Analiz Başlat'}
          </button>
        </div>

        {analysis && (
          <div className="bg-white/80 p-4 rounded-lg text-slate-800 text-sm leading-relaxed border border-indigo-100 shadow-sm animate-in fade-in slide-in-from-bottom-2">
            <div className="prose prose-sm max-w-none">
              <pre className="whitespace-pre-wrap font-sans">{analysis}</pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};