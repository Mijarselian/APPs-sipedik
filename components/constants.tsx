
import { LetterTemplate, OfficeInfo } from '../types';

export const LETTER_TEMPLATES: LetterTemplate[] = [
  {
    id: 'SURAT_TUGAS',
    title: 'Surat Perintah Tugas',
    description: 'Menugaskan guru/tendik untuk kegiatan tertentu.'
  },
  {
    id: 'SURAT_BERKALA',
    title: 'Surat Pengantar Gaji Berkala',
    description: 'Usulan kenaikan gaji berkala (KGB) setiap 2 tahun.'
  },
  {
    id: 'SURAT_USUL_PANGKAT',
    title: 'Surat Usulan Kenaikan Pangkat',
    description: 'Permohonan kenaikan pangkat/golongan personel.'
  },
  {
    id: 'SURAT_USUL_PENSIUN',
    title: 'Surat Usul Pemberhentian/Pensiun',
    description: 'Usulan pensiun karena mencapai batas usia pensiun (BUP).'
  },
  {
    id: 'SURAT_KETERANGAN',
    title: 'Surat Keterangan Aktif',
    description: 'Menerangkan bahwa guru/tendik tersebut masih aktif bertugas.'
  },
  {
    id: 'SURAT_SPMT',
    title: 'Surat Pernyataan Melaksanakan Tugas (SPMT)',
    description: 'Pernyataan resmi bahwa personel telah mulai melaksanakan tugas.'
  },
  {
    id: 'SURAT_SPTJM',
    title: 'Surat Pernyataan Tanggung Jawab Mutlak (SPTJM)',
    description: 'Pernyataan tanggung jawab mutlak atas kebenaran data atau laporan.'
  },
  {
    id: 'SURAT_SPD',
    title: 'Surat Perjalanan Dinas (SPD)',
    description: 'Dokumen pendukung biaya perjalanan dinas.'
  },
  {
    id: 'SURAT_PERMOHONAN_MUTASI',
    title: 'Surat Permohonan Mutasi',
    description: 'Permohonan mutasi induk pada aplikasi Dapodik.'
  },
  {
    id: 'SURAT_KET_PENGHASILAN',
    title: 'Surat Keterangan Penghasilan',
    description: 'Keterangan gaji/penghasilan bulanan personel.'
  },
  {
    id: 'SURAT_REKOMENDASI',
    title: 'Surat Rekomendasi',
    description: 'Rekomendasi untuk beasiswa, pindah tugas, atau diklat.'
  },
  {
    id: 'SURAT_UNDANGAN',
    title: 'Surat Undangan',
    description: 'Undangan resmi untuk menghadiri rapat atau acara.'
  },
  {
    id: 'SURAT_PENGANTAR',
    title: 'Surat Pengantar',
    description: 'Pengantar berkas atau dokumen ke instansi lain.'
  },
  {
    id: 'SURAT_PEMBERITAHUAN',
    title: 'Surat Pemberitahuan',
    description: 'Penyampaian informasi resmi.'
  },
  {
    id: 'SURAT_PANGGILAN',
    title: 'Surat Panggilan',
    description: 'Panggilan resmi kepada personel atau pihak terkait.'
  },
  {
    id: 'SURAT_PEMINJAMAN',
    title: 'Surat Peminjaman',
    description: 'Permohonan peminjaman sarana dan prasarana.'
  },
  {
    id: 'SURAT_CUTI',
    title: 'Surat Permohonan Cuti',
    description: 'Pengajuan cuti tahunan, sakit, atau alasan penting.'
  },
  {
    id: 'SURAT_IZIN',
    title: 'Surat Izin',
    description: 'Pemberian izin resmi untuk meninggalkan tugas sementara.'
  },
  {
    id: 'SURAT_PERNYATAAN',
    title: 'Surat Pernyataan',
    description: 'Pernyataan umum untuk berbagai keperluan kedinasan.'
  }
];

export const DEFAULT_OFFICE_INFO: OfficeInfo = {
  province: 'PEMERINTAH ACEH',
  department: 'DINAS PENDIDIKAN',
  branch: 'SLB NEGERI SEMADAM',
  address: 'Jalan Simpang Semadam - Salim Pinim Desa Ngkeran Alur Buluh Kecamatan Semadam Kabupaten Aceh Tenggara Kode Pos : 24673',
  contact: 'Email : slbnsemadamkutacane12@gmail.com',
  logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/b/b3/Lambang_Pancacita.png',
  headName: 'NAMA KEPALA SEKOLAH, S.Pd',
  headNip: '19000000 000000 0 000'
};
