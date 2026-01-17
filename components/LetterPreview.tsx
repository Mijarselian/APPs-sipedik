
import React from 'react';
import { LetterData, Staff, LetterType, OfficeInfo, PaperSize, PageOrientation, PageMargins, CustomMargins } from '../types';
import KopSurat from './KopSurat';
import { format } from 'date-fns';
// Fix: Import 'id' locale from specific path to resolve export error
import { id } from 'date-fns/locale/id';
import { Signature } from 'lucide-react';

interface Props {
  data: LetterData;
  staff: Staff;
  type: LetterType;
  officeInfo: OfficeInfo;
  paperSize?: PaperSize;
  orientation?: PageOrientation;
  margins?: PageMargins;
  customMargins?: CustomMargins;
}

const LetterPreview: React.FC<Props> = ({ 
  data, 
  staff, 
  type, 
  officeInfo, 
  paperSize = 'A4', 
  orientation = 'portrait',
  margins = 'normal',
  customMargins = { top: 25.4, bottom: 25.4, left: 25.4, right: 25.4 }
}) => {

  const getCity = () => {
    const parts = officeInfo.address.split('Kabupaten');
    if (parts.length > 1) {
      return parts[1].split('Kode')[0].trim();
    }
    return 'Kutacane';
  };

  const dimensions: Record<PaperSize, { w: number; h: number }> = {
    'A4': { w: 210, h: 297 },
    'LETTER': { w: 215.9, h: 279.4 },
    'LEGAL': { w: 215.9, h: 355.6 },
    'F4': { w: 215, h: 330 },
  };

  const dim = dimensions[paperSize];
  const width = orientation === 'portrait' ? dim.w : dim.h;
  const height = orientation === 'portrait' ? dim.h : dim.w;

  const getPadding = () => {
    if (margins === 'custom') {
      return `${customMargins.top}mm ${customMargins.right}mm ${customMargins.bottom}mm ${customMargins.left}mm`;
    }
    const marginStyles: Record<string, string> = {
      'normal': '20mm 20mm 20mm 30mm', // Standar: kiri lebih lebar untuk jilid
      'narrow': '12.7mm', 
      'wide': '30mm 30mm 30mm 40mm',   
    };
    return marginStyles[margins] || '20mm 20mm 20mm 30mm';
  };

  return (
    <div 
      id="letter-preview-content"
      style={{ 
        width: `${width}mm`, 
        minHeight: `${height}mm`,
        padding: getPadding(),
        fontSize: '12pt',
        fontFamily: '"Times New Roman", Times, serif'
      }}
      className="bg-white shadow-2xl mx-auto text-black leading-snug border border-gray-200 print:shadow-none print:border-none relative"
    >
      <KopSurat info={officeInfo} />
      
      {/* Block Header: Nomor & Alamat Tujuan */}
      <div className="flex justify-between items-start mb-8">
        <div className="w-[50%]">
          <table className="w-full text-[11pt]">
            <tbody>
              <tr>
                <td className="w-20">Nomor</td>
                <td className="w-4">:</td>
                <td>{data.number || '800/      /2026'}</td>
              </tr>
              <tr>
                <td>Lampiran</td>
                <td>:</td>
                <td>{data.attachment || '-'}</td>
              </tr>
              <tr>
                <td className="align-top">Perihal</td>
                <td className="align-top">:</td>
                <td className="font-bold underline uppercase decoration-1 underline-offset-2">
                  {data.subject || 'SURAT DINAS'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="w-[45%] text-[11pt]">
          <p className="mb-4">{getCity()}, {data.date ? format(new Date(data.date), 'dd MMMM yyyy', { locale: id }) : '................'}</p>
          <div className="space-y-1">
            <p>Kepada Yth,</p>
            <p className="font-bold whitespace-pre-wrap">{data.recipient || `Kepala Dinas Pendidikan\nProvinsi Aceh`}</p>
            <p>di -</p>
            <p className="font-bold ml-8">Tempat</p>
          </div>
        </div>
      </div>

      {/* Salutation & Body */}
      <div className="space-y-4 text-justify">
        <p className="indent-12">Dengan hormat,</p>
        
        <div className="whitespace-pre-wrap leading-relaxed indent-12 text-[12pt]">
          {data.content || 'Isi surat belum diinput...'}
        </div>

        {/* Data Personel Table */}
        <div className="my-6">
          <p className="mb-2">Adapun data personel yang dimaksud adalah sebagai berikut:</p>
          <table className="ml-12 w-full border-collapse">
            <tbody>
              <tr>
                <td className="w-40 py-1">Nama Lengkap</td>
                <td className="w-4">:</td>
                <td className="font-bold uppercase py-1">{staff.name}</td>
              </tr>
              <tr>
                <td className="py-1">NIP</td>
                <td>:</td>
                <td className="py-1">{staff.nip}</td>
              </tr>
              <tr>
                <td className="py-1">Pangkat/Golongan</td>
                <td>:</td>
                <td className="py-1">{staff.rank}</td>
              </tr>
              <tr>
                <td className="py-1">Jabatan</td>
                <td>:</td>
                <td className="py-1">{staff.position}</td>
              </tr>
              <tr>
                <td className="py-1">Unit Kerja</td>
                <td>:</td>
                <td className="py-1 uppercase">{staff.unit}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="indent-12">Demikian surat ini kami sampaikan, atas perhatian dan kerjasama Bapak/Ibu kami ucapkan terima kasih.</p>
      </div>

      {/* Signature Section */}
      <div className="mt-12 flex justify-end">
        <div className="w-72 text-center">
          <p className="mb-2">Kepala Sekolah,</p>
          
          <div className="h-24 flex items-center justify-center relative">
            {officeInfo.headSignatureUrl ? (
              <img 
                src={officeInfo.headSignatureUrl} 
                alt="Digital Signature" 
                className="max-h-full object-contain pointer-events-none"
              />
            ) : (
              <div className="no-print h-12 w-full flex items-center justify-center border border-dashed border-gray-200 rounded text-gray-300 text-[10px]">
                 (Tanda Tangan & Stempel)
              </div>
            )}
          </div>

          <div className="mt-2">
            <p className="font-bold underline uppercase decoration-1 underline-offset-4">{officeInfo.headName || '........................................'}</p>
            <p className="text-[11pt]">NIP. {officeInfo.headNip || '.............................'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LetterPreview;
