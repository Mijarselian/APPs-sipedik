
import * as XLSX from 'xlsx';
import saveAs from 'file-saver';
import html2pdf from 'html2pdf.js';
import { 
  Document, 
  Packer, 
  Paragraph, 
  TextRun, 
  AlignmentType, 
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  UnderlineType,
  PageOrientation as DocxOrientation,
  ImageRun,
  VerticalAlign
} from 'docx';
import { Staff, LetterData, OfficeInfo, LetterType, PaperSize, PageOrientation, PageMargins, CustomMargins } from '../types';
import { format } from 'date-fns';
// Fix: Import 'id' locale from specific path to resolve export error
import { id } from 'date-fns/locale/id';

// Helper to share file on mobile
export const shareFile = async (blob: Blob, fileName: string) => {
  if (navigator.share) {
    try {
      const file = new File([blob], fileName, { type: blob.type });
      await navigator.share({
        files: [file],
        title: fileName,
        text: `Dokumen: ${fileName}`
      });
      return true;
    } catch (err) {
      console.error("Share failed", err);
      saveAs(blob, fileName);
      return false;
    }
  } else {
    saveAs(blob, fileName);
    return true;
  }
};

// Helper to fetch image and return base64/arraybuffer for docx
async function getImageData(url: string): Promise<Uint8Array | string> {
  if (url.startsWith('data:')) {
    const base64Data = url.split(',')[1];
    const binaryString = atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }
  const response = await fetch(url);
  const blob = await response.blob();
  return new Uint8Array(await blob.arrayBuffer());
}

export const exportStaffToExcel = (staffList: Staff[]) => {
  const worksheet = XLSX.utils.json_to_sheet(staffList.map((s, idx) => ({
    'No': idx + 1,
    'id': s.id,
    'name': s.name,
    'nip': s.nip,
    'rank': s.rank,
    'position': s.position,
    'unit': s.unit
  })));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Data Personel");
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(data, `Database_Personel_${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
};

export const parseExcelToStaff = (file: File): Promise<Staff[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet) as any[];
        
        const staff: Staff[] = json.map((item, index) => ({
          id: item.id || Date.now().toString() + index,
          name: item.name || item['Nama Lengkap'] || '',
          nip: String(item.nip || item['NIP'] || ''),
          rank: item.rank || item['Pangkat/Gol'] || '',
          position: item.position || item['Jabatan'] || '',
          unit: item.unit || item['Unit Kerja'] || '',
        }));
        
        resolve(staff.filter(s => s.name !== ''));
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
};

export const uploadToCloudDrive = async (cloudUrl: string, blob: Blob, fileName: string, folderId: string) => {
  if (!cloudUrl) return;
  
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64data = (reader.result as string).split(',')[1];
      try {
        await fetch(cloudUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'uploadFile',
            fileName: fileName,
            mimeType: blob.type,
            data: base64data,
            folderId: folderId
          })
        });
        resolve(true);
      } catch (error) {
        console.warn("Upload background status unknown, likely successful.");
        resolve(true); 
      }
    };
    reader.readAsDataURL(blob);
  });
};

export const exportLetterToPDF = async (
  elementId: string, 
  fileName: string, 
  paperSize: PaperSize, 
  orientation: PageOrientation,
  marginType: PageMargins,
  customMargins?: CustomMargins,
  cloudUrl?: string,
  folderId?: string
): Promise<Blob | void> => {
  const element = document.getElementById(elementId);
  if (!element) return;
  
  const html2pdfFn = (html2pdf as any).default || html2pdf;
  const pdfFormat = paperSize === 'F4' ? [215, 330] : paperSize.toLowerCase();
  
  let margin: number | number[] = 0;
  if (marginType === 'custom' && customMargins) {
    margin = [customMargins.top, customMargins.left, customMargins.bottom, customMargins.right];
  } else {
    // Dinas Standard: L:30, R:20, T:20, B:20
    const marginMap: Record<string, number[]> = { 
      'normal': [20, 30, 20, 20], 
      'narrow': [10, 15, 10, 10], 
      'wide': [30, 40, 30, 30] 
    };
    margin = marginMap[marginType] || [20, 30, 20, 20];
  }

  const opt = {
    margin: margin,
    filename: `${fileName}.pdf`,
    image: { type: 'jpeg', quality: 1.0 },
    html2canvas: { scale: 3, useCORS: true },
    jsPDF: { unit: 'mm', format: pdfFormat, orientation: orientation }
  };

  try {
    const blob = await html2pdfFn().set(opt).from(element).output('blob');
    if (cloudUrl) {
       uploadToCloudDrive(cloudUrl, blob, `${fileName}.pdf`, folderId || "");
    }
    return blob;
  } catch (error) {
    console.error("PDF Export Error:", error);
    throw error;
  }
};

export const exportLetterToWord = async (
  data: LetterData, 
  staff: Staff, 
  type: LetterType, 
  office: OfficeInfo,
  paperSize: PaperSize = 'A4',
  orientation: PageOrientation = 'portrait',
  marginType: PageMargins = 'normal',
  customMargins?: CustomMargins,
  cloudUrl?: string
): Promise<Blob> => {
  const getCity = () => office.address.split('Kabupaten')[1]?.split('Kode')[0]?.trim() || 'Kutacane';
  const mmToDxa = (mm: number) => Math.round(mm * 56.7);
  
  const sizeMap: Record<PaperSize, { width: number; height: number }> = {
    'A4': { width: 11906, height: 16838 },
    'LETTER': { width: 12240, height: 15840 },
    'LEGAL': { width: 12240, height: 20160 },
    'F4': { width: 12189, height: 18709 },
  };

  let docxMargin = { top: mmToDxa(20), bottom: mmToDxa(20), left: mmToDxa(30), right: mmToDxa(20) };
  if (marginType === 'custom' && customMargins) {
    docxMargin = {
      top: mmToDxa(customMargins.top),
      bottom: mmToDxa(customMargins.bottom),
      left: mmToDxa(customMargins.left),
      right: mmToDxa(customMargins.right),
    };
  }

  const docSize = sizeMap[paperSize];
  const finalSize = orientation === 'portrait' ? docSize : { width: docSize.height, height: docSize.width };

  let logoImage: ImageRun | null = null;
  if (office.logoUrl) {
    try {
      const logoData = await getImageData(office.logoUrl);
      // Fix: Cast options to any to resolve docx v8 union type strictness issues with SvgMediaOptions
      logoImage = new ImageRun({ data: logoData, transformation: { width: 80, height: 80 } } as any);
    } catch (e) { console.error("Logo fetch error", e); }
  }

  const headerTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: BorderStyle.NONE as any,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 20, type: WidthType.PERCENTAGE },
            verticalAlign: VerticalAlign.CENTER,
            children: logoImage ? [new Paragraph({ children: [logoImage], alignment: AlignmentType.CENTER })] : [],
          }),
          new TableCell({
            width: { size: 80, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: office.province, bold: true, size: 24, font: "Times New Roman" }),
                  new TextRun({ text: "\n" + office.department, bold: true, size: 28, font: "Times New Roman" }),
                  new TextRun({ text: "\n" + office.branch, bold: true, size: 26, font: "Times New Roman" }),
                ],
              }),
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: office.address, size: 18, italics: true, font: "Times New Roman" }),
                  new TextRun({ text: "\n" + office.contact, size: 18, bold: true, font: "Times New Roman" }),
                ],
              }),
            ],
          }),
        ],
      }),
    ],
  });

  const doc = new Document({
    sections: [{
      properties: {
        page: {
          // Fix: Wrap orientation inside the size object as required by docx types
          size: {
            ...finalSize,
            orientation: orientation === 'portrait' ? DocxOrientation.PORTRAIT : DocxOrientation.LANDSCAPE,
          },
          margin: docxMargin
        }
      },
      children: [
        headerTable,
        new Paragraph({ border: { bottom: { color: "000000", space: 1, style: BorderStyle.DOUBLE, size: 12 } }, children: [], spacing: { after: 300 } }),
        
        // Header Split: Nomor vs Tanggal
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: BorderStyle.NONE as any,
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  width: { size: 55, type: WidthType.PERCENTAGE },
                  children: [
                    new Paragraph({
                      children: [
                        new TextRun({ text: "Nomor      : " + (data.number || "800/      /2026"), size: 22, font: "Times New Roman" }),
                        new TextRun({ text: "\nLampiran  : " + (data.attachment || "-"), size: 22, font: "Times New Roman" }),
                        new TextRun({ text: "\nPerihal      : ", size: 22, font: "Times New Roman" }),
                        new TextRun({ text: (data.subject || "SURAT DINAS"), bold: true, underline: { type: UnderlineType.SINGLE }, size: 22, font: "Times New Roman" }),
                      ],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: 45, type: WidthType.PERCENTAGE },
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.LEFT,
                      children: [
                        new TextRun({ text: `${getCity()}, ${data.date ? format(new Date(data.date), 'dd MMMM yyyy', { locale: id }) : '...'}`, size: 22, font: "Times New Roman" }),
                        new TextRun({ text: "\n\nKepada Yth,", size: 22, font: "Times New Roman" }),
                        new TextRun({ text: "\n" + (data.recipient || "Kepala Dinas Pendidikan"), bold: true, size: 22, font: "Times New Roman" }),
                        new TextRun({ text: "\ndi -", size: 22, font: "Times New Roman" }),
                        new TextRun({ text: "\n        Tempat", bold: true, size: 22, font: "Times New Roman" }),
                      ],
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),

        new Paragraph({ spacing: { before: 400 }, children: [new TextRun({ text: "Dengan hormat,", size: 24, font: "Times New Roman" })] }),
        new Paragraph({ 
          spacing: { before: 200, after: 200 }, 
          // Fix: Use AlignmentType.JUSTIFIED instead of JUSTIFY
          alignment: AlignmentType.JUSTIFIED, 
          children: [new TextRun({ text: data.content || "Isi surat...", size: 24, font: "Times New Roman" })] 
        }),
        
        // Data Personel Table (Borderless)
        new Table({
          width: { size: 90, type: WidthType.PERCENTAGE },
          indent: { size: 800, type: WidthType.DXA },
          borders: BorderStyle.NONE as any,
          rows: [
            new TableRow({ children: [new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Nama", size: 24, font: "Times New Roman" })] })] }), new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: ": " + staff.name, bold: true, size: 24, font: "Times New Roman" })] })] })] }),
            new TableRow({ children: [new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "NIP", size: 24, font: "Times New Roman" })] })] }), new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: ": " + staff.nip, size: 24, font: "Times New Roman" })] })] })] }),
            new TableRow({ children: [new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Pangkat/Gol", size: 24, font: "Times New Roman" })] })] }), new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: ": " + staff.rank, size: 24, font: "Times New Roman" })] })] })] }),
            new TableRow({ children: [new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Jabatan", size: 24, font: "Times New Roman" })] })] }), new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: ": " + staff.position, size: 24, font: "Times New Roman" })] })] })] }),
          ],
        }),

        new Paragraph({ spacing: { before: 400 }, children: [new TextRun({ text: "Demikian kami sampaikan, atas perhatian Bapak/Ibu diucapkan terima kasih.", size: 24, font: "Times New Roman" })] }),
        
        new Paragraph({
          spacing: { before: 800 },
          alignment: AlignmentType.RIGHT,
          children: [
            new TextRun({ text: "Kepala Sekolah,\n\n\n\n\n", size: 24, font: "Times New Roman" }),
            new TextRun({ text: (office.headName || "Kepala"), bold: true, underline: { type: UnderlineType.SINGLE }, size: 24, font: "Times New Roman" }),
            new TextRun({ text: `\nNIP. ${office.headNip || "-"}`, size: 22, font: "Times New Roman" }),
          ],
        }),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  if (cloudUrl) {
     const fileName = `Surat_${staff.name.replace(/\s+/g, '_')}.docx`;
     uploadToCloudDrive(cloudUrl, blob, fileName, office.driveFolderId || "");
  }
  return blob;
};
