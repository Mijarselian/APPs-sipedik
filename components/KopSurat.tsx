
import React from 'react';
import { OfficeInfo } from '../types';

interface Props {
  info: OfficeInfo;
}

const KopSurat: React.FC<Props> = ({ info }) => {
  return (
    <div className="w-full border-b-[3px] border-black pb-1 mb-6">
      <div className="border-b border-black pb-3">
        <table className="w-full border-collapse">
          <tbody>
            <tr>
              <td className="w-24 align-middle pr-4">
                <div className="w-24 h-24 flex items-center justify-center">
                  <img 
                    src={info.logoUrl} 
                    alt="Logo Instansi" 
                    className="max-w-full max-h-full object-contain"
                    style={{ filter: 'grayscale(100%)' }} // Standar surat dinas sering hitam putih
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://upload.wikimedia.org/wikipedia/commons/b/b3/Lambang_Pancacita.png';
                    }}
                  />
                </div>
              </td>
              <td className="text-center align-middle">
                <h3 className="text-[14pt] font-bold uppercase leading-tight tracking-tight">{info.province}</h3>
                <h2 className="text-[16pt] font-bold uppercase leading-tight">{info.department}</h2>
                <h4 className="text-[14pt] font-bold uppercase leading-tight">{info.branch}</h4>
                <p className="text-[10pt] mt-1 font-normal italic leading-tight">{info.address}</p>
                <p className="text-[10pt] font-bold mt-1">{info.contact}</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default KopSurat;
