
import React, { useState, useEffect, useRef } from 'react';
import { Staff, LetterData, LetterType, OfficeInfo, PaperSize, PageOrientation, PageMargins, CustomMargins } from './types';
import { LETTER_TEMPLATES, DEFAULT_OFFICE_INFO } from './components/constants';
import StaffManager from './StaffManager';
import PersonnelServices from './PersonnelServices';
import LetterPreview from './components/LetterPreview';
import { generateProfessionalLetterContent } from './services/geminiService';
import { exportLetterToWord, exportLetterToPDF, shareFile } from './services/exportService';
import { 
  FileText, 
  Users, 
  ChevronRight, 
  Loader2,
  Settings,
  FileCode,
  LogOut,
  LayoutDashboard,
  FileDown,
  Cloud,
  Copy,
  Sparkles,
  Zap,
  Globe,
  Info,
  CalendarClock,
  Share2,
  CheckCircle,
  Search,
  ExternalLink,
  HelpCircle
} from 'lucide-react';
import saveAs from 'file-saver';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toast, setToast] = useState<{ show: boolean, msg: string }>({ show: false, msg: '' });
  
  const [adminCreds, setAdminCreds] = useState({ username: 'admin', password: 'admin' });
  const [view, setView] = useState<'HOME' | 'STAFF' | 'SERVICES' | 'GENERATE' | 'SETTINGS'>('HOME');
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [officeInfo, setOfficeInfo] = useState<OfficeInfo>(DEFAULT_OFFICE_INFO);
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<LetterType>('SURAT_TUGAS');
  
  const [paperSize, setPaperSize] = useState<PaperSize>('A4');
  const [orientation, setOrientation] = useState<PageOrientation>('portrait');
  const [margins, setMargins] = useState<PageMargins>('normal');
  const [customMargins, setCustomMargins] = useState<CustomMargins>({
    top: 25.4,
    bottom: 25.4,
    left: 25.4,
    right: 25.4
  });
  
  const [aiLoading, setAiLoading] = useState(false);
  const [aiContext, setAiContext] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [isTestingCloud, setIsTestingCloud] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'IDLE' | 'SYNCING' | 'SUCCESS' | 'ERROR'>('IDLE');
  
  const [letterData, setLetterData] = useState<LetterData>({
    number: '',
    date: new Date().toISOString().split('T')[0],
    subject: '',
    recipient: '',
    content: '',
    staffId: ''
  });

  const showToast = (msg: string) => {
    setToast({ show: true, msg });
    setTimeout(() => setToast({ show: false, msg: '' }), 3000);
  };

  useEffect(() => {
    const savedStaff = localStorage.getItem('sip_staff');
    if (savedStaff) setStaffList(JSON.parse(savedStaff));
    
    const savedOffice = localStorage.getItem('sip_office');
    if (savedOffice) {
      const parsed = JSON.parse(savedOffice);
      setOfficeInfo({ ...DEFAULT_OFFICE_INFO, ...parsed });
    }

    const savedCreds = localStorage.getItem('sip_admin_creds');
    if (savedCreds) setAdminCreds(JSON.parse(savedCreds));

    const auth = localStorage.getItem('sip_auth');
    if (auth === 'true') setIsAuthenticated(true);
  }, []);

  const syncToCloud = async (url: string, data: Staff[]) => {
    if (!url || !url.startsWith('https://script.google.com')) return;
    setSyncStatus('SYNCING');
    try {
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors', 
        body: JSON.stringify({ 
          action: 'saveStaff', 
          sheet: officeInfo.sheetName || "Staff", 
          data: data 
        }),
      });
      setSyncStatus('SUCCESS');
    } catch (err) { 
      console.error("Sync error:", err);
      setSyncStatus('ERROR'); 
    }
    finally { setTimeout(() => setSyncStatus('IDLE'), 3000); }
  };

  useEffect(() => {
    localStorage.setItem('sip_staff', JSON.stringify(staffList));
    if (officeInfo.cloudUrl && view !== 'SETTINGS' && isAuthenticated) {
      const timeout = setTimeout(() => syncToCloud(officeInfo.cloudUrl!, staffList), 5000);
      return () => clearTimeout(timeout);
    }
  }, [staffList, officeInfo.cloudUrl, isAuthenticated]);

  useEffect(() => {
    localStorage.setItem('sip_office', JSON.stringify(officeInfo));
  }, [officeInfo]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    if (loginForm.username === adminCreds.username && loginForm.password === adminCreds.password) {
      setIsAuthenticated(true);
      localStorage.setItem('sip_auth', 'true');
    } else {
      setLoginError('Username atau Password salah.');
    }
    setLoginLoading(false);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('sip_auth');
    setView('HOME');
  };

  const testCloudConnection = async () => {
    if (!officeInfo.cloudUrl) {
      alert("Masukkan URL Cloud Deployment terlebih dahulu.");
      return;
    }
    setIsTestingCloud(true);
    try {
      const response = await fetch(`${officeInfo.cloudUrl}?action=getCreds`);
      if (response.ok || response.status === 0) {
        showToast("Koneksi Berhasil!");
      } else {
        showToast("Status: " + response.status);
      }
    } catch (err) {
      showToast("Gagal terhubung ke Cloud.");
    } finally {
      setIsTestingCloud(false);
    }
  };

  const handleQuickAction = (staffId?: string, template?: LetterType) => {
    if (staffId) {
      const staff = staffList.find(s => s.id === staffId);
      if (staff) setSelectedStaff(staff);
    }
    if (template) {
      setSelectedTemplate(template);
      const templateTitle = LETTER_TEMPLATES.find(t => t.id === template)?.title || '';
      setLetterData(prev => ({ ...prev, subject: templateTitle }));
    }
    setView('GENERATE');
  };

  const handleGenerateAI = async () => {
    if (!selectedStaff || !aiContext) return;
    setAiLoading(true);
    try {
      const content = await generateProfessionalLetterContent(selectedStaff, selectedTemplate, aiContext);
      setLetterData((prev) => ({ ...prev, content }));
    } catch (error) { console.error(error); } finally { setAiLoading(false); }
  };

  const handleExportPDF = async () => {
    if (!selectedStaff) return;
    setIsExportingPDF(true);
    try { 
      const fileName = `Surat_${selectedStaff.name.replace(/\s+/g, '_')}`;
      const blob = await exportLetterToPDF(
        'letter-preview-content', 
        fileName, 
        paperSize, orientation, margins, customMargins,
        officeInfo.cloudUrl, officeInfo.driveFolderId
      ); 
      if (blob) {
        saveAs(blob, `${fileName}.pdf`);
        showToast("PDF Berhasil Disimpan!");
      }
    } catch (error) { alert("Gagal ekspor ke PDF."); } finally { setIsExportingPDF(false); }
  };

  const handleExportWord = async () => {
    if (!selectedStaff) return;
    setIsExporting(true);
    try { 
      const fileName = `Surat_${selectedStaff.name.replace(/\s+/g, '_')}`;
      const blob = await exportLetterToWord(
        letterData, selectedStaff, selectedTemplate, officeInfo, 
        paperSize, orientation, margins, customMargins, officeInfo.cloudUrl
      ); 
      saveAs(blob, `${fileName}.docx`);
      showToast("Word Berhasil Disimpan!");
    } catch (error) { console.error(error); } finally { setIsExporting(false); }
  };

  const handleShare = async () => {
    if (!selectedStaff) return;
    setIsSharing(true);
    try {
      const fileName = `Surat_${selectedStaff.name.replace(/\s+/g, '_')}`;
      const blob = await exportLetterToPDF(
        'letter-preview-content', 
        fileName, 
        paperSize, orientation, margins, customMargins
      );
      if (blob) {
        await shareFile(blob, `${fileName}.pdf`);
      }
    } catch (err) { alert("Gagal membagikan file."); } finally { setIsSharing(false); }
  };

  const handleCopyScript = () => {
    const script = `/** 
 * SIPEDIK BRIDGE SCRIPT v3.7
 * Solusi untuk error JSON.parse(e.postData.contents)
 */

function doGet(e) {
  const action = e.parameter.action;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  if (action === 'getStaff') {
    const sheet = ss.getSheetByName(e.parameter.sheet || "Staff") || ss.insertSheet("Staff");
    const data = sheet.getDataRange().getValues();
    if (data.length < 2) return responseJSON([]);
    const headers = data[0];
    const rows = data.slice(1).map(row => {
      const obj = {};
      headers.forEach((h, i) => obj[h] = row[i]);
      return obj;
    });
    return responseJSON(rows);
  }
  
  if (action === 'getCreds') {
    return responseJSON({ 
      status: "connected", 
      spreadsheet: ss.getName(),
      timestamp: new Date().toISOString() 
    });
  }
  
  return responseJSON({ status: "ok", message: "SIPEDIK Bridge is Active" });
}

function doPost(e) {
  // SOLUSI: Cek apakah postData ada sebelum di-parse
  if (!e.postData || !e.postData.contents) {
    return responseJSON({ status: "error", message: "Empty POST body" });
  }

  let p;
  try {
    p = JSON.parse(e.postData.contents);
  } catch (err) {
    return responseJSON({ status: "error", message: "Invalid JSON format: " + err.toString() });
  }
  
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  if (p.action === 'saveStaff') {
    const sheetName = p.sheet || "Staff";
    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) sheet = ss.insertSheet(sheetName);
    
    sheet.clear();
    if (p.data && p.data.length > 0) {
      const headers = Object.keys(p.data[0]);
      sheet.appendRow(headers);
      p.data.forEach(row => {
        sheet.appendRow(headers.map(h => row[h] || ""));
      });
    }
    return responseJSON({ status: "ok", count: p.data.length });
  }
  
  if (p.action === 'uploadFile') {
    try {
      const folderId = p.folderId || "";
      const folder = folderId ? DriveApp.getFolderById(folderId) : DriveApp.getRootFolder();
      const decodedData = Utilities.base64Decode(p.data);
      const blob = Utilities.newBlob(decodedData, p.mimeType, p.fileName);
      const file = folder.createFile(blob);
      return responseJSON({ 
        status: "ok", 
        url: file.getUrl(), 
        id: file.getId()
      });
    } catch (err) {
      return responseJSON({ status: "error", message: err.toString() });
    }
  }
  
  return responseJSON({ status: "error", message: "Action not found" });
}

function responseJSON(d) {
  return ContentService.createTextOutput(JSON.stringify(d))
    .setMimeType(ContentService.MimeType.JSON);
}`;
    navigator.clipboard.writeText(script);
    showToast("Skrip v3.7 Berhasil Disalin!");
  };

  const navItems = [
    { id: 'HOME', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'STAFF', label: 'Personel', icon: Users },
    { id: 'SERVICES', label: 'Layanan', icon: CalendarClock },
    { id: 'GENERATE', label: 'Buat Surat', icon: FileText },
    { id: 'SETTINGS', label: 'Pengaturan', icon: Settings },
  ];

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-indigo-600/10 rounded-full blur-[160px]" />
        <div className="w-full max-w-md animate-in zoom-in-95 duration-700">
          <div className="bg-white/5 backdrop-blur-3xl border border-white/10 rounded-[3rem] p-10 md:p-14 shadow-2xl">
             <div className="flex flex-col items-center mb-10">
              <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 p-5 rounded-[2rem] shadow-2xl mb-6">
                <Globe className="text-white" size={48} />
              </div>
              <h1 className="text-white text-4xl font-black tracking-tighter mb-2">SIPEDIK</h1>
              <p className="text-indigo-300 text-[10px] font-bold uppercase tracking-[0.4em]">SISTEM PERSURATAN DIGITAL</p>
            </div>
            <form onSubmit={handleLogin} className="space-y-6">
              <input type="text" placeholder="Username" className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white outline-none focus:border-indigo-500 font-bold transition-all" value={loginForm.username} onChange={e => setLoginForm({...loginForm, username: e.target.value})} required />
              <input type="password" placeholder="Password" className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl text-white outline-none focus:border-indigo-500 font-bold transition-all" value={loginForm.password} onChange={e => setLoginForm({...loginForm, password: e.target.value})} required />
              {loginError && <p className="text-red-400 text-xs font-bold text-center">{loginError}</p>}
              <button disabled={loginLoading} type="submit" className="w-full bg-white text-indigo-950 py-5 rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl hover:bg-indigo-50 transition-all flex items-center justify-center gap-3">
                {loginLoading ? <Loader2 className="animate-spin" /> : <>MASUK <ChevronRight size={18} /></>}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-['Plus_Jakarta_Sans']">
      {/* Toast */}
      {toast.show && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[300] bg-indigo-600 text-white px-8 py-4 rounded-3xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300">
          <CheckCircle size={20} />
          <span className="font-black text-sm uppercase tracking-widest">{toast.msg}</span>
        </div>
      )}

      {/* Sidebar */}
      <aside className={`no-print hidden md:flex flex-col bg-[#1e293b] text-white transition-all duration-300 relative ${sidebarCollapsed ? 'w-24' : 'w-72'}`}>
        <div className="p-8 flex items-center gap-4">
          <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-lg"><FileText size={24} /></div>
          {!sidebarCollapsed && <h1 className="text-xl font-black tracking-tighter leading-none">SIPEDIK</h1>}
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => (
              <button key={item.id} onClick={() => setView(item.id as any)} className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all relative group ${view === item.id ? 'bg-indigo-600 shadow-xl' : 'hover:bg-white/5'}`}>
                <item.icon size={22} className={view === item.id ? 'text-white' : 'text-slate-400'} />
                {!sidebarCollapsed && <span className="text-sm font-bold truncate">{item.label}</span>}
              </button>
          ))}
        </nav>
        <div className="p-6 mt-auto border-t border-white/5">
           <button onClick={handleLogout} className={`w-full flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-4'} p-4 rounded-2xl text-red-400 font-bold hover:bg-red-500/10`}>
             <LogOut size={22} />
             {!sidebarCollapsed && <span className="text-sm">Keluar</span>}
           </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="no-print bg-white/70 backdrop-blur-xl border-b border-slate-200/60 h-20 flex items-center justify-between px-8 shrink-0 z-50">
          <div>
            <h2 className="text-lg font-black text-slate-900">{navItems.find(n => n.id === view)?.label}</h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Sistem Cloud Terintegrasi</p>
          </div>
          {officeInfo.cloudUrl && (
            <div className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-full border ${syncStatus === 'SUCCESS' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-50 text-slate-400 border-slate-100'}`}>
              <Cloud size={14} className={syncStatus === 'SYNCING' ? 'animate-bounce' : ''} />
              <span className="text-[10px] font-black uppercase tracking-widest">{syncStatus === 'SYNCING' ? 'Singkron...' : 'Drive Aktif'}</span>
              <div className={`w-2 h-2 rounded-full ${syncStatus === 'SUCCESS' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
            </div>
          )}
        </header>

        <main className="flex-1 overflow-y-auto p-6 md:p-10 no-scrollbar">
          {view === 'HOME' && (
            <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in">
              <div className="bg-gradient-to-br from-indigo-600 to-indigo-950 rounded-[4rem] p-12 text-white relative overflow-hidden shadow-2xl">
                 <div className="relative z-10 space-y-8">
                    <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-white/10 rounded-full border border-white/20 text-[10px] font-black uppercase tracking-widest">
                       <Cloud size={14} /> Sinkronisasi Database Otomatis
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-tight max-w-3xl">Persuratan Tanpa Batas.</h1>
                    <p className="text-indigo-100 text-lg md:text-xl font-medium max-w-xl opacity-80 leading-relaxed">Kelola database guru dan tendik Anda di Google Sheets dan biarkan AI menyusun surat untuk Anda.</p>
                 </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {navItems.slice(1).map(item => (
                  <div key={item.id} onClick={() => setView(item.id as any)} className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all group cursor-pointer">
                    <item.icon size={36} className="text-indigo-600 mb-8 group-hover:scale-110 transition-transform" />
                    <h3 className="text-xl font-black text-slate-900">{item.label}</h3>
                  </div>
                ))}
              </div>
            </div>
          )}

          {view === 'STAFF' && <StaffManager staffList={staffList} onAdd={s => setStaffList([...staffList, s])} onDelete={id => setStaffList(staffList.filter(s => s.id !== id))} onBulkAdd={ns => setStaffList([...staffList, ...ns])} />}
          {view === 'SERVICES' && <PersonnelServices staffList={staffList} onAction={handleQuickAction} />}
          
          {view === 'SETTINGS' && (
            <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in pb-20">
               <div className="bg-white rounded-[4rem] shadow-xl border border-slate-100 p-10 md:p-16 space-y-16">
                  {/* Cloud Guide Section */}
                  <div className="space-y-10">
                    <div className="flex items-center justify-between">
                       <h3 className="text-3xl font-black text-slate-900 flex items-center gap-4">
                          <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600"><HelpCircle size={28} /></div>
                          Panduan Koneksi Database
                       </h3>
                       <button onClick={handleCopyScript} className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-3 hover:bg-indigo-700 transition-all shadow-xl">
                          <Copy size={18} /> Salin Skrip Jembatan v3.7
                       </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                       <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 space-y-4">
                          <div className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center font-black">1</div>
                          <p className="text-sm font-bold text-slate-700 leading-relaxed">Buka <a href="https://script.google.com" target="_blank" className="text-indigo-600 underline">Apps Script</a> dan buat proyek baru.</p>
                       </div>
                       <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 space-y-4">
                          <div className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center font-black">2</div>
                          <p className="text-sm font-bold text-slate-700 leading-relaxed">Hapus kode bawaan, <b>Paste</b> skrip yang sudah disalin, lalu klik <b>Simpan</b>.</p>
                       </div>
                       <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 space-y-4">
                          <div className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center font-black">3</div>
                          <p className="text-sm font-bold text-slate-700 leading-relaxed">Klik <b>Deploy</b> > <b>Web App</b>. Pilih 'Anyone' pada akses, lalu <b>Salin URL</b>-nya.</p>
                       </div>
                    </div>
                  </div>

                  {/* Config Inputs */}
                  <div className="bg-slate-900 p-10 md:p-14 rounded-[3.5rem] text-white space-y-10 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-10 opacity-5"><Cloud size={150} /></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                       <div className="space-y-3">
                          <label className="text-[10px] font-black text-indigo-300 uppercase tracking-widest ml-2">URL Web App (Bridge URL)</label>
                          <input className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl outline-none font-bold text-white focus:bg-white/10 transition-all" value={officeInfo.cloudUrl || ''} onChange={e => setOfficeInfo({...officeInfo, cloudUrl: e.target.value})} placeholder="https://script.google.com/macros/s/.../exec" />
                       </div>
                       <div className="space-y-3">
                          <label className="text-[10px] font-black text-indigo-300 uppercase tracking-widest ml-2">ID Folder Google Drive (Opsional)</label>
                          <input className="w-full bg-white/5 border border-white/10 p-5 rounded-2xl outline-none font-bold text-white focus:bg-white/10 transition-all" value={officeInfo.driveFolderId || ''} onChange={e => setOfficeInfo({...officeInfo, driveFolderId: e.target.value})} placeholder="ID dari URL folder Google Drive" />
                       </div>
                    </div>
                    <div className="flex justify-end pt-4 border-t border-white/5 relative z-10">
                       <button onClick={testCloudConnection} disabled={isTestingCloud} className="px-10 py-5 bg-indigo-600 rounded-3xl font-black text-xs uppercase tracking-widest flex items-center gap-4 hover:bg-indigo-500 transition-all shadow-xl disabled:opacity-50">
                          {isTestingCloud ? <Loader2 className="animate-spin" /> : <Zap className="text-yellow-400" />} {isTestingCloud ? 'Menghubungkan...' : 'Tes Koneksi Sekarang'}
                       </button>
                    </div>
                  </div>

                  {/* Institution Details */}
                  <div className="space-y-8">
                    <h3 className="text-2xl font-black text-slate-900">Data Institusi & Kepala Sekolah</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <input className="w-full bg-slate-50 border-2 border-slate-50 p-5 rounded-2xl outline-none font-bold focus:border-indigo-500" placeholder="Username Admin" value={adminCreds.username} onChange={e => setAdminCreds({...adminCreds, username: e.target.value})} />
                       <input className="w-full bg-slate-50 border-2 border-slate-50 p-5 rounded-2xl outline-none font-bold focus:border-indigo-500" placeholder="Password Admin" value={adminCreds.password} onChange={e => setAdminCreds({...adminCreds, password: e.target.value})} />
                       <input className="w-full bg-slate-50 border-2 border-slate-50 p-5 rounded-2xl outline-none font-bold focus:border-indigo-500" placeholder="Nama Kepala Sekolah" value={officeInfo.headName} onChange={e => setOfficeInfo({...officeInfo, headName: e.target.value})} />
                       <input className="w-full bg-slate-50 border-2 border-slate-50 p-5 rounded-2xl outline-none font-bold focus:border-indigo-500" placeholder="NIP Kepala Sekolah" value={officeInfo.headNip} onChange={e => setOfficeInfo({...officeInfo, headNip: e.target.value})} />
                    </div>
                  </div>

                  <button onClick={() => {
                    localStorage.setItem('sip_admin_creds', JSON.stringify(adminCreds));
                    setView('HOME');
                    showToast("Pengaturan Disimpan");
                  }} className="w-full bg-indigo-600 text-white py-8 rounded-[3rem] font-black text-xl shadow-2xl hover:bg-indigo-700 transition-all">SIMPAN SEMUA PERUBAHAN</button>
               </div>
            </div>
          )}

          {view === 'GENERATE' && (
            <div className="max-w-[1700px] mx-auto grid grid-cols-1 xl:grid-cols-12 gap-10 animate-in fade-in pb-20">
               <div className="no-print xl:col-span-4 space-y-8">
                  <div className="bg-white p-10 rounded-[4rem] shadow-xl border border-slate-100 space-y-8 xl:sticky xl:top-24 max-h-[calc(100vh-160px)] overflow-y-auto no-scrollbar">
                     <select className="w-full border-2 border-slate-50 p-5 rounded-2xl bg-slate-50 font-black text-sm" value={selectedStaff?.id || ''} onChange={(e) => setSelectedStaff(staffList.find(s => s.id === e.target.value) || null)}>
                       <option value="">-- PILIH PERSONEL --</option>
                       {staffList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                     </select>
                     <select className="w-full border-2 border-slate-50 p-5 rounded-2xl bg-slate-50 font-black text-sm" value={selectedTemplate} onChange={(e) => setSelectedTemplate(e.target.value as LetterType)}>
                       {LETTER_TEMPLATES.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
                     </select>
                     
                     <div className="bg-indigo-950 text-white p-8 rounded-[3rem] space-y-4">
                        <label className="text-xs font-black flex items-center gap-3 text-indigo-300"><Sparkles size={18} /> Asisten AI</label>
                        <textarea className="w-full border-none p-5 rounded-2xl text-sm outline-none bg-white/10" placeholder="Keperluan surat..." value={aiContext} onChange={e => setAiContext(e.target.value)} />
                        <button onClick={handleGenerateAI} disabled={aiLoading || !selectedStaff} className="w-full bg-white text-indigo-950 py-4 rounded-xl font-black flex items-center justify-center gap-2">
                           {aiLoading ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} />} GENERATE ISI
                        </button>
                     </div>

                     <textarea className="w-full border-2 border-slate-100 p-6 rounded-[2rem] text-sm bg-slate-50/50 min-h-[150px]" value={letterData.content} onChange={e => setLetterData({...letterData, content: e.target.value})} />

                     <div className="grid grid-cols-2 gap-4">
                        <button onClick={handleExportWord} disabled={!selectedStaff || isExporting} className="bg-slate-100 py-5 rounded-[2rem] font-black flex items-center justify-center gap-2 hover:bg-slate-200">
                          {isExporting ? <Loader2 className="animate-spin" /> : <FileCode size={20} className="text-blue-500" />} WORD
                        </button>
                        <button onClick={handleExportPDF} disabled={!selectedStaff || isExportingPDF} className="bg-slate-900 text-white py-5 rounded-[2rem] font-black flex items-center justify-center gap-2 hover:bg-black">
                          {isExportingPDF ? <Loader2 className="animate-spin" /> : <FileDown size={20} className="text-indigo-400" />} PDF
                        </button>
                        <button onClick={handleShare} disabled={!selectedStaff || isSharing} className="col-span-2 bg-emerald-600 text-white py-5 rounded-[2rem] font-black flex items-center justify-center gap-2 hover:bg-emerald-700">
                           {isSharing ? <Loader2 className="animate-spin" /> : <Share2 size={20} />} BAGIKAN
                        </button>
                     </div>
                  </div>
               </div>
               
               <div className="xl:col-span-8 bg-slate-200/40 p-6 md:p-16 rounded-[5rem] flex items-start justify-center overflow-auto shadow-inner no-scrollbar">
                  {selectedStaff ? (
                    <div className="transition-all duration-500 origin-top scale-95 hover:scale-100 shadow-[0_50px_100px_rgba(0,0,0,0.15)]">
                       <LetterPreview data={letterData} staff={selectedStaff} type={selectedTemplate} officeInfo={officeInfo} paperSize={paperSize} orientation={orientation} margins={margins} customMargins={customMargins} />
                    </div>
                  ) : (
                    <div className="h-full w-full min-h-[600px] flex flex-col items-center justify-center text-slate-300 bg-white/50 rounded-[4rem] border-4 border-dashed border-slate-200">
                       <Search size={100} className="mb-6 opacity-5" />
                       <p className="text-2xl font-black uppercase tracking-widest">Pilih Personel Dahulu</p>
                    </div>
                  )}
               </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
