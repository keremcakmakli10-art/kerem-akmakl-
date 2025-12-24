import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { UserPlus, Trash2, Shield, User as UserIcon, Save, X, Edit2, Lock, Key, AlertCircle } from 'lucide-react';

interface UserManagementProps {
  users: User[];
  onAddUser: (user: User) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (userId: string) => void;
}

export const UserManagement: React.FC<UserManagementProps> = ({ users, onAddUser, onUpdateUser, onDeleteUser }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const [newName, setNewName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('STAFF');

  const [editName, setEditName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('STAFF');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newUsername || !newPassword) return;
    onAddUser({ id: Date.now().toString(), name: newName, username: newUsername, password: newPassword, role: newRole });
    setIsAdding(false);
    setNewName(''); setNewUsername(''); setNewPassword('');
  };

  const handleEditClick = (user: User) => {
    setEditingUser(user);
    setEditName(user.name);
    setEditUsername(user.username);
    setEditPassword(user.password);
    setEditRole(user.role);
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    onUpdateUser({ ...editingUser, name: editName, username: editUsername, password: editPassword, role: editRole });
    setEditingUser(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2"><Shield className="w-5 h-5 text-indigo-600" /> Kullanıcılar</h2>
          <p className="text-sm text-slate-500">Personel yetki ve şifre yönetimi.</p>
        </div>
        <button onClick={() => setIsAdding(!isAdding)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium">
          {isAdding ? <X className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
          {isAdding ? 'İptal' : 'Yeni Personel'}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAdd} className="bg-indigo-50 p-6 rounded-xl border border-indigo-100 animate-in slide-in-from-top-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input required type="text" value={newName} onChange={e => setNewName(e.target.value)} className="px-3 py-2 rounded-lg border border-indigo-200" placeholder="Ad Soyad" />
            <input required type="text" value={newUsername} onChange={e => setNewUsername(e.target.value)} className="px-3 py-2 rounded-lg border border-indigo-200" placeholder="Kullanıcı Adı" />
            <input required type="text" value={newPassword} onChange={e => setNewPassword(e.target.value)} className="px-3 py-2 rounded-lg border border-indigo-200" placeholder="Şifre" />
            <select value={newRole} onChange={e => setNewRole(e.target.value as UserRole)} className="px-3 py-2 rounded-lg border border-indigo-200 bg-white">
              <option value="STAFF">Personel</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <button type="submit" className="mt-4 bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium flex items-center gap-2 ml-auto"><Save className="w-4 h-4" /> Kaydet</button>
        </form>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr className="text-xs font-semibold text-slate-500 uppercase">
              <th className="px-6 py-4">Personel</th>
              <th className="px-6 py-4">Yetki</th>
              <th className="px-6 py-4 text-right">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"><UserIcon className="w-4 h-4" /></div>
                  <div className="flex flex-col"><span className="font-bold text-slate-700">{u.name}</span><span className="text-xs text-slate-400">{u.username}</span></div>
                </td>
                <td className="px-6 py-4"><span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${u.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-700' : 'bg-green-100 text-green-700'}`}>{u.role}</span></td>
                <td className="px-6 py-4 text-right flex justify-end gap-1">
                  <button onClick={() => handleEditClick(u)} className="p-2 text-slate-400 hover:text-indigo-600"><Edit2 className="w-4 h-4" /></button>
                  {u.username !== 'admin' && <button onClick={() => setUserToDelete(u)} className="p-2 text-red-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {userToDelete && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-sm w-full text-center">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600"><AlertCircle className="w-8 h-8" /></div>
            <h3 className="text-xl font-bold mb-2">Kullanıcıyı Sil?</h3>
            <p className="text-sm text-slate-500 mb-6"><b>{userToDelete.name}</b> personeli silinecektir. Bu işlem geri alınamaz.</p>
            <div className="flex gap-3">
              <button onClick={() => setUserToDelete(null)} className="flex-1 py-2 bg-slate-100 rounded-xl font-bold">İptal</button>
              <button onClick={() => { onDeleteUser(userToDelete.id); setUserToDelete(null); }} className="flex-1 py-2 bg-red-600 text-white rounded-xl font-bold">Sil</button>
            </div>
          </div>
        </div>
      )}

      {editingUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-3xl shadow-2xl max-w-md w-full">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><Key className="w-5 h-5 text-indigo-600" /> Düzenle</h3>
            <form onSubmit={handleUpdate} className="space-y-4">
              <input required type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full px-4 py-2 bg-slate-50 border rounded-xl" placeholder="Ad Soyad" />
              <input required type="text" value={editUsername} onChange={e => setEditUsername(e.target.value)} className="w-full px-4 py-2 bg-slate-50 border rounded-xl" placeholder="Kullanıcı Adı" />
              <input required type="text" value={editPassword} onChange={e => setEditPassword(e.target.value)} className="w-full px-4 py-2 bg-slate-50 border rounded-xl" placeholder="Şifre" />
              {editingUser.username !== 'admin' && (
                <select value={editRole} onChange={e => setEditRole(e.target.value as UserRole)} className="w-full px-4 py-2 bg-slate-50 border rounded-xl">
                  <option value="STAFF">Personel</option>
                  <option value="ADMIN">Admin</option>
                </select>
              )}
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setEditingUser(null)} className="flex-1 py-2 bg-slate-100 rounded-xl font-bold">İptal</button>
                <button type="submit" className="flex-1 py-2 bg-indigo-600 text-white rounded-xl font-bold">Güncelle</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};