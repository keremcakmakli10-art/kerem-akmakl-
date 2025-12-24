import React, { useState, useRef, useEffect } from 'react';
import { Vehicle, ColorStock } from '../types';
import { generateVehicleDescription } from '../services/geminiService';
import { Plus, Trash2, Sparkles, Loader2, Save, X, Image as ImageIcon, Link as LinkIcon, Upload, Globe } from 'lucide-react';

interface VehicleFormProps {
  onSave: (vehicle: Vehicle) => void;
  onCancel: () => void;
}

export const VehicleForm: React.FC<VehicleFormProps> = ({ onSave, onCancel }) => {
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState(new Date().getFullYear());
  const [price, setPrice] = useState(0);
  const [category, setCategory] = useState<Vehicle['category']>('Sedan');
  const [description, setDescription] = useState('');
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [colorStocks, setColorStocks] = useState<ColorStock[]>([{ colorName: 'Beyaz', quantity: 1 }]);
  const [sources, setSources] = useState<any[]>([]);
  
  // To prevent overwriting if user manually typed something
  const [isManualEdit, setIsManualEdit] = useState(false);

  // Image State
  const [imageMode, setImageMode] = useState<'upload' | 'url'>('upload');
  const [imageUrl, setImageUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-generate description effect
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (brand.trim().length > 1 && model.trim().length > 1 && !isManualEdit && !isGeneratingDesc) {
        setIsGeneratingDesc(true);
        const result = await generateVehicleDescription(brand, model, year, category);
        setDescription(result.text);
        if (result.sources) setSources(result.sources);
        setIsGeneratingDesc(false);
      }
    }, 1500); // 1.5 second debounce

    return () => clearTimeout(timer);
  }, [brand, model, year, category]);

  const handleAddColor = () => {
    setColorStocks([...colorStocks, { colorName: '', quantity: 1 }]);
  };

  const handleRemoveColor = (index: number) => {
    if (colorStocks.length > 1) {
      setColorStocks(colorStocks.filter((_, i) => i !== index));
    }
  };

  const handleColorChange = (index: number, field: keyof ColorStock, value: string | number) => {
    const newStocks = [...colorStocks];
    if (field === 'quantity') {
      newStocks[index] = { ...newStocks[index], [field]: Number(value) };
    } else {
      newStocks[index] = { ...newStocks[index], [field]: String(value) };
    }
    setColorStocks(newStocks);
  };

  const handleManualDescriptionChange = (val: string) => {
    setDescription(val);
    setIsManualEdit(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const totalStock = colorStocks.reduce((sum, item) => sum + item.quantity, 0);
    const vehicleId = crypto.randomUUID();

    const finalImageUrl = imageUrl || `https://loremflickr.com/400/300/${encodeURIComponent(`${brand},${category},car`)}/all`;

    const newVehicle: Vehicle = {
      id: vehicleId,
      brand,
      model,
      year,
      price,
      category,
      description,
      stockByColor: colorStocks,
      totalStock,
      imageUrl: finalImageUrl,
      createdAt: new Date().toISOString()
    };

    onSave(newVehicle);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-100 max-w-2xl mx-auto animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Yeni Araç Ekle</h2>
          <p className="text-xs text-slate-500">Bilgileri girdikçe AI otomatik açıklama oluşturur.</p>
        </div>
        <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">
          <X className="w-6 h-6" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Marka</label>
            <input
              required
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Örn: BMW"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Model</label>
            <input
              required
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="Örn: 320i"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Yıl</label>
            <input
              required
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Kasa Tipi</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="Sedan">Sedan</option>
              <option value="SUV">SUV</option>
              <option value="Hatchback">Hatchback</option>
              <option value="Coupe">Coupe</option>
              <option value="Truck">Truck/Pickup</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Fiyat (TL)</label>
            <input
              required
              type="number"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              placeholder="0.00"
            />
          </div>
        </div>
        
        {/* Image Upload Section */}
        <div className="border-t border-b border-slate-100 py-4">
          <label className="block text-sm font-medium text-slate-700 mb-2">Araç Fotoğrafı</label>
          
          <div className="flex gap-4 mb-3">
             <button
               type="button"
               onClick={() => setImageMode('upload')}
               className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border ${imageMode === 'upload' ? 'bg-blue-50 border-blue-200 text-blue-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
             >
               <Upload className="w-4 h-4" /> Dosya Yükle
             </button>
             <button
               type="button"
               onClick={() => setImageMode('url')}
               className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border ${imageMode === 'url' ? 'bg-blue-50 border-blue-200 text-blue-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
             >
               <LinkIcon className="w-4 h-4" /> Resim Linki
             </button>
          </div>

          {imageMode === 'upload' ? (
            <div 
              className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:bg-slate-50 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              {imageUrl ? (
                <div className="relative h-40 w-full">
                  <img src={imageUrl} alt="Preview" className="h-full w-full object-contain rounded-lg" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity rounded-lg text-white font-medium">
                    Değiştir
                  </div>
                </div>
              ) : (
                <div className="text-slate-500">
                  <ImageIcon className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  <p className="text-sm">Fotoğraf seçmek için tıklayın</p>
                  <p className="text-xs text-slate-400 mt-1">PNG, JPG, JPEG (Max 5MB)</p>
                </div>
              )}
              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileUpload}
              />
            </div>
          ) : (
            <div>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/car.jpg"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none mb-2"
              />
              {imageUrl && (
                <div className="h-40 w-full bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                  <img 
                    src={imageUrl} 
                    alt="Preview" 
                    className="h-full w-full object-cover"
                    onError={(e) => (e.currentTarget.src = 'https://placehold.co/600x400?text=Invalid+URL')}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Renk ve Stok Adedi</label>
          <div className="space-y-3">
            {colorStocks.map((stock, index) => (
              <div key={index} className="flex gap-3 items-end animate-in fade-in">
                <div className="flex-1">
                  <label className="text-xs text-slate-500 mb-1 block">Renk İsmi</label>
                  <input
                    required
                    type="text"
                    value={stock.colorName}
                    onChange={(e) => handleColorChange(index, 'colorName', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                    placeholder="Örn: Metalik Gri"
                  />
                </div>
                <div className="w-24">
                  <label className="text-xs text-slate-500 mb-1 block">Adet</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={stock.quantity}
                    onChange={(e) => handleColorChange(index, 'quantity', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-center"
                  />
                </div>
                {colorStocks.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveColor(index)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={handleAddColor}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 mt-2"
            >
              <Plus className="w-4 h-4" /> Başka Renk Ekle
            </button>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-sm font-medium text-slate-700">Açıklama</label>
            <div className="flex items-center gap-2">
              {isGeneratingDesc && (
                <span className="text-[10px] text-blue-500 flex items-center gap-1 animate-pulse">
                  <Globe className="w-3 h-3" /> İnternette aranıyor...
                </span>
              )}
              <div className="text-xs flex items-center gap-1 text-purple-600 bg-purple-50 px-2 py-1 rounded-full">
                {isGeneratingDesc ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                AI Otomatik
              </div>
            </div>
          </div>
          <textarea
            value={description}
            onChange={(e) => handleManualDescriptionChange(e.target.value)}
            rows={4}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm transition-colors ${isGeneratingDesc ? 'bg-slate-50 border-blue-200' : 'border-slate-300'}`}
            placeholder="Marka ve model girdiğinizde AI burayı otomatik dolduracaktır..."
          ></textarea>
          {sources.length > 0 && !isGeneratingDesc && (
            <p className="text-[10px] text-slate-400 mt-1 italic">
              * Veriler Google Search ile internet üzerinden doğrulanmıştır.
            </p>
          )}
        </div>

        <div className="flex gap-4 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium"
          >
            İptal
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" /> Kaydet
          </button>
        </div>
      </form>
    </div>
  );
};