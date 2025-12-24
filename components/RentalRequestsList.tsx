
import React from 'react';
import { RentalRequest } from '../types';
import { Clock, Phone, User, Car, CheckCircle, XCircle, Trash2, Calendar } from 'lucide-react';

interface RentalRequestsListProps {
  requests: RentalRequest[];
  onUpdateStatus: (id: string, status: RentalRequest['status']) => void;
  onDeleteRequest: (id: string) => void;
}

export const RentalRequestsList: React.FC<RentalRequestsListProps> = ({ requests, onUpdateStatus, onDeleteRequest }) => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-black text-slate-800 flex items-center gap-2 mb-2">
          <Clock className="w-6 h-6 text-indigo-600" /> Kiralama Talepleri
        </h2>
        <p className="text-sm text-slate-500 font-medium">Müşterilerden gelen saatlik kiralama istekleri burada görünür.</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {requests.length === 0 ? (
          <div className="bg-white p-20 rounded-2xl border border-dashed border-slate-300 text-center text-slate-400">
            Henüz kiralama talebi bulunmuyor.
          </div>
        ) : (
          requests.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((req) => (
            <div key={req.id} className={`bg-white border p-6 rounded-2xl shadow-sm transition-all flex flex-col md:flex-row justify-between items-center gap-6 ${req.status === 'PENDING' ? 'border-indigo-100 border-l-4 border-l-indigo-600' : 'border-slate-100'}`}>
              <div className="flex items-center gap-4 w-full md:w-auto">
                <div className="bg-slate-100 p-4 rounded-2xl">
                  <User className="text-slate-400" />
                </div>
                <div>
                  <h4 className="font-black text-slate-800">{req.customerName}</h4>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-1 font-bold">
                    <Phone className="w-3 h-3" /> {req.customerPhone}
                  </div>
                </div>
              </div>

              <div className="flex-1 w-full md:w-auto px-4 border-l border-r border-slate-50 hidden md:block">
                 <div className="flex items-center gap-2 text-sm font-black text-indigo-600 mb-1">
                   <Car className="w-4 h-4" /> {req.vehicleName}
                 </div>
                 <div className="flex items-center gap-4 text-xs font-bold text-slate-400">
                    <span className="bg-slate-50 px-2 py-1 rounded flex items-center gap-1"><Clock className="w-3 h-3" /> {req.hours} Saat</span>
                    <span className="bg-green-50 text-green-600 px-2 py-1 rounded">{req.totalPrice.toLocaleString('tr-TR')} TL</span>
                 </div>
              </div>

              <div className="flex items-center gap-3 w-full md:w-auto justify-end">
                {req.status === 'PENDING' ? (
                  <>
                    <button 
                      onClick={() => onUpdateStatus(req.id, 'APPROVED')}
                      className="flex-1 md:flex-none px-4 py-2 bg-green-500 text-white rounded-xl font-bold text-xs flex items-center gap-2 hover:bg-green-600 transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" /> Onayla
                    </button>
                    <button 
                      onClick={() => onUpdateStatus(req.id, 'REJECTED')}
                      className="flex-1 md:flex-none px-4 py-2 bg-red-50 text-red-600 rounded-xl font-bold text-xs flex items-center gap-2 hover:bg-red-100 transition-colors"
                    >
                      <XCircle className="w-4 h-4" /> Reddet
                    </button>
                  </>
                ) : (
                  <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest ${req.status === 'APPROVED' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {req.status === 'APPROVED' ? 'Onaylandı' : 'Reddedildi'}
                  </div>
                )}
                <button 
                  onClick={() => onDeleteRequest(req.id)}
                  className="p-2 text-slate-300 hover:text-red-500 transition-colors"
                  title="Kaydı Sil"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
