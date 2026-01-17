
import React from 'react';
import { Staff, LetterType } from './types';
// Fix: Remove unused 'subMonths' import
import { format, addYears, isBefore } from 'date-fns';
// Fix: Import 'id' locale from specific path to resolve export error
import { id } from 'date-fns/locale/id';
import { 
  TrendingUp, 
  DollarSign, 
  LogOut, 
  AlertTriangle, 
  Calendar,
  ChevronRight,
  Clock,
  FilePlus2
} from 'lucide-react';

interface Props {
  staffList: Staff[];
  onAction: (staffId: string, template: LetterType) => void;
}

const PersonnelServices: React.FC<Props> = ({ staffList, onAction }) => {
  
  const calculateNextDates = (staff: Staff) => {
    const dates = {
      retirement: '',
      nextPromotion: '',
      nextPeriodic: '',
      retirementUrgent: false,
      promotionUrgent: false,
      periodicUrgent: false,
      urgent: false
    };

    const now = new Date();
    const threshold = addYears(now, 1);

    if (staff.birthDate) {
      const bup = addYears(new Date(staff.birthDate), 60);
      dates.retirement = format(bup, 'dd MMMM yyyy', { locale: id });
      if (isBefore(bup, threshold)) {
        dates.retirementUrgent = true;
        dates.urgent = true;
      }
    }

    if (staff.lastPromotionTmt) {
      const next = addYears(new Date(staff.lastPromotionTmt), 4);
      dates.nextPromotion = format(next, 'dd MMMM yyyy', { locale: id });
      if (isBefore(next, threshold)) {
        dates.promotionUrgent = true;
        dates.urgent = true;
      }
    }

    if (staff.lastPeriodicTmt) {
      const next = addYears(new Date(staff.lastPeriodicTmt), 2);
      dates.nextPeriodic = format(next, 'dd MMMM yyyy', { locale: id });
      if (isBefore(next, threshold)) {
        dates.periodicUrgent = true;
        dates.urgent = true;
      }
    }

    return dates;
  };

  return (
    <div className="space-y-10 animate-in fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Layanan Personel</h2>
          <p className="text-slate-500 font-medium">Monitoring Kenaikan Pangkat, Gaji Berkala, dan Pensiun Guru/Tendik.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Urgent Alerts */}
        <div className="lg:col-span-4 space-y-6">
           <div className="bg-orange-500 p-8 rounded-[3rem] text-white shadow-xl shadow-orange-500/20 relative overflow-hidden">
              <div className="absolute -right-4 -bottom-4 opacity-10">
                 <AlertTriangle size={120} />
              </div>
              <h3 className="text-xl font-black mb-2">Perhatian Sistem</h3>
              <p className="text-orange-100 text-sm font-medium">Terdapat {staffList.filter(s => calculateNextDates(s).urgent).length} personel yang mendekati batas waktu usulan.</p>
           </div>

           <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
              <h4 className="font-black text-slate-900 flex items-center gap-3">
                 <Clock className="text-indigo-600" size={18} /> Ringkasan Layanan
              </h4>
              <div className="space-y-4">
                 <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                    <span className="text-xs font-black uppercase text-slate-400">Total Personel</span>
                    <span className="text-lg font-black text-slate-900">{staffList.length}</span>
                 </div>
                 <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-2xl">
                    <span className="text-xs font-black uppercase text-indigo-400">Usul Berkala</span>
                    <span className="text-lg font-black text-indigo-900">{staffList.filter(s => s.lastPeriodicTmt).length}</span>
                 </div>
                 <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-2xl">
                    <span className="text-xs font-black uppercase text-emerald-400">Usul Pangkat</span>
                    <span className="text-lg font-black text-emerald-900">{staffList.filter(s => s.lastPromotionTmt).length}</span>
                 </div>
              </div>
           </div>
        </div>

        {/* Data Table */}
        <div className="lg:col-span-8">
           <div className="bg-white rounded-[3.5rem] border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-8 border-b border-slate-50 bg-slate-50/50">
                 <h4 className="font-black text-slate-900">Jadwal Monitoring Terintegrasi</h4>
              </div>
              <div className="overflow-x-auto">
                 <table className="w-full text-left">
                    <thead>
                       <tr className="text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-50">
                          <th className="px-8 py-6">Nama Personel</th>
                          <th className="px-4 py-6">Status Usulan</th>
                          <th className="px-4 py-6 text-center">Aksi</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                       {staffList.map(staff => {
                         const info = calculateNextDates(staff);
                         return (
                           <tr key={staff.id} className="group hover:bg-slate-50/50 transition-colors">
                              <td className="px-8 py-6">
                                 <div className="flex flex-col">
                                    <span className="text-sm font-black text-slate-900">{staff.name}</span>
                                    <span className="text-[10px] font-bold text-slate-400">NIP. {staff.nip}</span>
                                 </div>
                              </td>
                              <td className="px-4 py-6 space-y-2">
                                 {info.nextPeriodic && (
                                   <div className={`flex items-center gap-2 text-[11px] font-bold ${info.periodicUrgent ? 'text-orange-600' : 'text-slate-500'}`}>
                                      <DollarSign size={12} /> Berkala: {info.nextPeriodic}
                                   </div>
                                 )}
                                 {info.nextPromotion && (
                                   <div className={`flex items-center gap-2 text-[11px] font-bold ${info.promotionUrgent ? 'text-indigo-600' : 'text-slate-500'}`}>
                                      <TrendingUp size={12} /> Pangkat: {info.nextPromotion}
                                   </div>
                                 )}
                                 {info.retirement && (
                                   <div className={`flex items-center gap-2 text-[11px] font-bold ${info.retirementUrgent ? 'text-red-600' : 'text-slate-500'}`}>
                                      <LogOut size={12} /> Pensiun: {info.retirement}
                                   </div>
                                 )}
                              </td>
                              <td className="px-4 py-6">
                                 <div className="flex flex-col gap-2">
                                    {info.retirementUrgent && (
                                      <button onClick={() => onAction(staff.id, 'SURAT_USUL_PENSIUN')} className="flex items-center justify-between gap-2 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-[10px] font-black uppercase hover:bg-red-600 hover:text-white transition-all group/btn">
                                         Buat Usul Pensiun <FilePlus2 size={12} />
                                      </button>
                                    )}
                                    {info.promotionUrgent && (
                                      <button onClick={() => onAction(staff.id, 'SURAT_USUL_PANGKAT')} className="flex items-center justify-between gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-black uppercase hover:bg-indigo-600 hover:text-white transition-all group/btn">
                                         Buat Usul Pangkat <FilePlus2 size={12} />
                                      </button>
                                    )}
                                    {info.periodicUrgent && (
                                      <button onClick={() => onAction(staff.id, 'SURAT_BERKALA')} className="flex items-center justify-between gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase hover:bg-emerald-600 hover:text-white transition-all group/btn">
                                         Buat Gaji Berkala <FilePlus2 size={12} />
                                      </button>
                                    )}
                                    {!info.urgent && (
                                      <div className="text-center py-2">
                                         <span className="text-[10px] text-slate-300 font-bold uppercase">Belum Waktunya</span>
                                      </div>
                                    )}
                                 </div>
                              </td>
                           </tr>
                         );
                       })}
                    </tbody>
                 </table>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default PersonnelServices;
