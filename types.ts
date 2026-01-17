
export type StaffRole = 'GURU' | 'TENDIK';
export type PaperSize = 'A4' | 'LETTER' | 'LEGAL' | 'F4';
export type PageOrientation = 'portrait' | 'landscape';
export type PageMargins = 'normal' | 'narrow' | 'wide' | 'custom';

export interface CustomMargins {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface Staff {
  id: string;
  name: string;
  nip: string;
  rank: string; 
  position: string; 
  unit: string; 
  // New tracking fields
  birthDate?: string;
  lastPromotionTmt?: string;
  lastPeriodicTmt?: string;
}

export interface OfficeInfo {
  province: string;
  department: string;
  branch: string;
  address: string;
  contact: string;
  logoUrl: string;
  headName: string;
  headNip: string;
  headSignatureUrl?: string;
  cloudUrl?: string; 
  sheetName?: string; 
  driveFolderId?: string;
}

export type LetterType = 
  | 'SURAT_PERMOHONAN_MUTASI' 
  | 'SURAT_TUGAS' 
  | 'SURAT_KETERANGAN' 
  | 'SURAT_UNDANGAN'
  | 'SURAT_REKOMENDASI'
  | 'SURAT_PENGANTAR'
  | 'SURAT_PEMBERITAHUAN'
  | 'SURAT_IZIN'
  | 'SURAT_SPMT'
  | 'SURAT_SPTJM'
  | 'SURAT_KET_PENGHASILAN'
  | 'SURAT_SPD'
  | 'SURAT_PANGGILAN'
  | 'SURAT_PEMINJAMAN'
  | 'SURAT_CUTI'
  | 'SURAT_PERNYATAAN'
  // New Letter Types
  | 'SURAT_USUL_PENSIUN'
  | 'SURAT_BERKALA'
  | 'SURAT_USUL_PANGKAT';

export interface LetterData {
  number: string;
  date: string;
  subject: string;
  recipient: string;
  content: string;
  attachment?: string;
  staffId: string;
}

export interface LetterTemplate {
  id: LetterType;
  title: string;
  description: string;
}

export interface PageSettings {
  size: PaperSize;
  orientation: PageOrientation;
  margins: PageMargins;
  customMargins?: CustomMargins;
}
