
import { GoogleGenAI } from "@google/genai";
import { Staff, LetterType } from "../types";

// Service to generate professional letter content using Gemini
export const generateProfessionalLetterContent = async (
  staff: Staff,
  letterType: LetterType,
  context: string
): Promise<string> => {
  // Always use this format for initialization as per @google/genai guidelines
  // Use the API key exclusively from process.env.API_KEY
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Bertindaklah sebagai Sekretaris Dinas Pendidikan yang sangat formal dan profesional. 
    Buatlah isi surat (hanya bagian inti/body saja) dalam bahasa Indonesia yang sangat formal untuk jenis surat: ${letterType}.
    
    Data Personel:
    Nama: ${staff.name}
    NIP: ${staff.nip}
    Jabatan: ${staff.position}
    Pangkat/Gol: ${staff.rank}
    Unit Kerja: ${staff.unit}

    Konteks/Keperluan Khusus: ${context}

    Aturan:
    1. Gunakan bahasa Indonesia baku dan sangat sopan.
    2. Pastikan alurnya logis: Pembuka, Isi (Point detail), dan Penutup.
    3. Jika ini Surat Tugas, sebutkan tanggal dan tempat berdasarkan konteks (jika ada).
    4. Kembalikan HANYA teks isi suratnya saja, jangan sertakan KOP atau tanda tangan.
    5. Berikan format paragraf yang rapi.
  `;

  try {
    // Correct method to call generateContent according to guidelines
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    
    // Direct access to .text property as per guidelines (do not call as a function)
    return response.text || "Gagal menghasilkan konten. Silakan coba lagi.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Terjadi kesalahan saat menghubungi asisten AI. Silakan tulis isi surat secara manual.";
  }
};
