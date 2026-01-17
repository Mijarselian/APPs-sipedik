
import React, { useState, useRef } from 'react';
import { Staff } from './types';
import { UserPlus, Trash2, Users, Download, FileUp, RefreshCw, Calendar } from 'lucide-react';
import { exportStaffToExcel, parseExcelToStaff } from './services/exportService';

interface Props {
  staffList: Staff[];
  onAdd: (staff: Staff) => void;
  onDelete: (id: string) => void;
  onBulkAdd?: (staff: Staff[]) => void;
}

const StaffManager: React.FC<Props> = ({ staffList, onAdd, onDelete, onBulkAdd }) => {
  const [showForm, setShowForm] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<Omit<Staff, 'id'>>({
    name: '',
    nip: '',
    rank: '',
    position: '',
    unit: '',
    birthDate: '',
    lastPromotionTmt: '',
    lastPeriodicTmt: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({ ...formData, id: Date.now().toString() });
    setFormData({ 
      name: '', nip: '', rank: '', position: '', unit: '', birthDate: '', lastPromotionTmt: '', lastPeriodicTmt: ''
    });
    setShowForm(false);
  };

  const handleImportExcel = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsImporting(true);
    try {
      const data = await parseExcelToStaff(file);
      if (onBulkAdd) {
        onBulkAdd(data);
        alert(`Berhasil mengimpor ${data.length} data personel.`);
      }
    } catch (err) {
      alert("Gagal mengimpor file Excel. Pastikan format kolom sesuai.");
      console.error(err);
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h2 className="text-2xl md:text-3xl font-black text-slate-900 flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-xl text-blue-600">
            <Users size={28} />
          </div>
          Database Personel
        </h2>
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <button 
            onClick={() => fileInputRef.current?.click()}
            disabled={isImporting}
            className="flex-1 md:flex-none bg-white hover:bg-slate-50 text-slate-700 px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 border border-slate-200 transition font-bold text-sm shadow-sm"
          >
            {isImporting ? <RefreshCw size={16} className="animate-spin" /> : <FileUp size={16} />} 
            Impor Excel
          </button>
          <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx, .xls" onChange={handleImportExcel} />
          
          <button 
            onClick={() => exportStaffToExcel(staffList)}
            disabled={staffList.length === 0}
            className="flex-1 md:flex-none bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 border border-emerald-200 transition font-bold disabled:opacity-50 text-sm"
          >
            <Download size={16} /> Ekspor Excel
          </button>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="flex-1 md:flex-none bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl flex items-center justify-center gap-2 transition font-bold shadow-lg shadow-blue-500/20 text-sm"
          >
            <UserPlus size={16} /> Tambah Data
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 space-y-6 animate-in fade-in slide-in-from-top-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Nama Lengkap & Gelar</label>
              <input className="w-full border-2 border-slate-50 p-3 rounded-xl focus:border-blue-500 outline-none transition bg-slate-50 text-sm font-bold" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">NIP</label>
              <input className="w-full border-2 border-slate-50 p-3 rounded-xl focus:border-blue-500 outline-none transition bg-slate-50 text-sm font-bold" value={formData.nip} onChange={e => setFormData({...formData, nip: e.target.value})} required />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Pangkat / Golongan</label>
              <input className="w-full border-2 border-slate-50 p-3 rounded-xl focus:border-blue-500 outline-none transition bg-slate-50 text-sm" value={formData.rank} onChange={e => setFormData({...formData, rank: e.target.value})} required />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Jabatan</label>
              <input className="w-full border-2 border-slate-50 p-3 rounded-xl focus:border-blue-500 outline-none transition bg-slate-50 text-sm" value={formData.position} onChange={e => setFormData({...formData, position: e.target.value})} required />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-50 grid grid-cols-1 md:grid-cols-3 gap-5">
             <div className="space-y-1">
                <label className="text-[10px] font-bold text-indigo-400 uppercase ml-1 flex items-center gap-2"><Calendar size={12} /> Tanggal Lahir</label>
                <input type="date" className="w-full border-2 border-indigo-50/30 p-3 rounded-xl focus:border-indigo-500 outline-none transition bg-indigo-50/20 text-sm" value={formData.birthDate} onChange={e => setFormData({...formData, birthDate: e.target.value})} />
             </div>
             <div className="space-y-1">
                <label className="text-[10px] font-bold text-emerald-400 uppercase ml-1 flex items-center gap-2"><Calendar size={12} /> TMT Pangkat Terakhir</label>
                <input type="date" className="w-full border-2 border-emerald-50/30 p-3 rounded-xl focus:border-emerald-500 outline-none transition bg-emerald-50/20 text-sm" value={formData.lastPromotionTmt} onChange={e => setFormData({...formData, lastPromotionTmt: e.target.value})} />
             </div>
             <div className="space-y-1">
                <label className="text-[10px] font-bold text-orange-400 uppercase ml-1 flex items-center gap-2"><Calendar size={12} /> TMT Berkala Terakhir</label>
                <input type="date" className="w-full border-2 border-orange-50/30 p-3 rounded-xl focus:border-orange-500 outline-none transition bg-orange-50/20 text-sm" value={formData.lastPeriodicTmt} onChange={e => setFormData({...formData, lastPeriodicTmt: e.target.value})} />
             </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2 text-slate-500 font-bold hover:bg-slate-50 rounded-xl transition">Batal</button>
            <button type="submit" className="bg-blue-600 text-white px-10 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/20 transition hover:bg-blue-700">Simpan Data</button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {staffList.length === 0 ? (
          <div className="col-span-full py-20 text-center bg-white rounded-[2rem] border border-dashed border-slate-200">
             <p className="text-slate-400 font-medium italic">Belum ada data personel.</p>
          </div>
        ) : staffList.map(staff => (
          <div key={staff.id} className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 hover:border-blue-200 transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-blue-50 p-3 rounded-2xl text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Users size={20} />
              </div>
              <button onClick={() => onDelete(staff.id)} className="text-slate-300 hover:text-red-500 p-2 hover:bg-red-50 rounded-full transition">
                <Trash2 size={18} />
              </button>
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-lg leading-tight mb-1">{staff.name}</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4">NIP. {staff.nip}</p>
              
              <div className="space-y-2 pt-4 border-t border-slate-50">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400 font-medium">Jabatan</span>
                  <span className="text-slate-700 font-bold text-right truncate max-w-[150px]">{staff.position}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400 font-medium">Pangkat</span>
                  <span className="text-slate-700 font-bold">{staff.rank}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StaffManager;
