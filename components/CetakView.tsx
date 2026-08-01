import React, { useState } from 'react';
import { FileText, Award, Users, Printer, Eye, ChevronDown, Check } from 'lucide-react';
import { Peserta, Juri, Penilaian, Pengaturan } from '../lib/types';
import { BatikBorder, BatikCorner, BatikCloud } from './BatikOrnament';

interface CetakViewProps {
  peserta: Peserta[];
  juri: Juri[];
  penilaian: Penilaian[];
  pengaturan: Pengaturan;
}

export const CetakView: React.FC<CetakViewProps> = ({ peserta, juri, penilaian, pengaturan }) => {
  const [activePrintMode, setActivePrintMode] = useState<'ba' | 'piagam-juri' | 'piagam-peserta'>('ba');
  const [selectedJuriId, setSelectedJuriId] = useState<string>('');
  const [selectedPesertaId, setSelectedPesertaId] = useState<string>('');
  const [baCabang, setBaCabang] = useState<'Nembang'>('Nembang');

  const activeJuriList = juri.filter(j => j.role === 'Juri');

  // 1. Calculate Standings
  const standingsData = peserta.map(p => {
    const scores = penilaian.filter(n => n.pesertaId === p.id);
    let avgBahasa = 0;
    let avgIsi = 0;
    let avgPerusahaan = 0;
    let totalScore = 0;

    if (scores.length > 0) {
      const sumBahasa = scores.reduce((sum, n) => sum + ((n.vokal.artikulasi + n.vokal.teknikNembang + n.vokal.pedotan) / 3), 0);
      const sumIsi = scores.reduce((sum, n) => sum + ((n.penghayatan.penjiwaanIsi + n.penghayatan.improvisasi) / 2), 0);
      const sumPerusahaan = scores.reduce((sum, n) => sum + ((n.penampilan.mimikGestur + n.penampilan.penguasaanPanggung) / 2), 0);
      
      avgBahasa = Math.round((sumBahasa / scores.length) * 100) / 100;
      avgIsi = Math.round((sumIsi / scores.length) * 100) / 100;
      avgPerusahaan = Math.round((sumPerusahaan / scores.length) * 100) / 100;
      
      const sumTotal = scores.reduce((sum, n) => sum + n.totalNilai, 0);
      totalScore = Math.round((sumTotal / scores.length) * 100) / 100;
    }

    return {
      peserta: p,
      scoredCount: scores.length,
      avgBahasa,
      avgIsi,
      avgPerusahaan,
      totalScore
    };
  });

  // TIEBREAKER SORT
  const sortedStandings = [...standingsData].sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.avgBahasa !== a.avgBahasa) return b.avgBahasa - a.avgBahasa;
    if (b.avgIsi !== a.avgIsi) return b.avgIsi - a.avgIsi;
    if (b.avgPerusahaan !== a.avgPerusahaan) return b.avgPerusahaan - a.avgPerusahaan;
    return parseInt(a.peserta.nomor) - parseInt(b.peserta.nomor);
  });

  const getJuaraName = (index: number) => {
    if (index === 0) return "Juara I";
    if (index === 1) return "Juara II";
    if (index === 2) return "Juara III";
    if (index === 3) return "Harapan I";
    if (index === 4) return "Harapan II";
    if (index === 5) return "Harapan III";
    return `Peringkat ${index + 1}`;
  };

  const handleTriggerPrint = () => {
    let elementId = '';
    let docTitle = 'Cetak Laporan';
    if (activePrintMode === 'ba') {
      elementId = 'print-view-ba';
      docTitle = 'Berita Acara - Nembang Sunda 2026';
    } else if (activePrintMode === 'piagam-juri') {
      elementId = 'print-view-piagam-juri';
      docTitle = `Piagam Juri - ${selectedJuri?.nama || 'Dewan Juri'}`;
    } else if (activePrintMode === 'piagam-peserta') {
      elementId = 'print-view-piagam-peserta';
      docTitle = `Piagam Peserta - ${selectedPeserta?.nama || 'Peserta'}`;
    }

    const element = document.getElementById(elementId);
    if (!element) {
      window.print();
      return;
    }

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html lang="id">
          <head>
            <meta charset="utf-8">
            <title>${docTitle}</title>
            <script src="https://cdn.tailwindcss.com"></script>
            <style>
              @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&display=swap');
              
              body {
                font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
                background-color: #f8fafc;
                margin: 0;
                padding: 40px 20px;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
              }
              
              .font-serif {
                font-family: 'Playfair Display', Georgia, Cambria, serif;
              }
              
              /* Print optimizations */
              @media print {
                body {
                  background-color: white !important;
                  padding: 0 !important;
                  margin: 0 !important;
                  display: block !important;
                  min-height: auto !important;
                }
                .no-print {
                  display: none !important;
                }
              }
            </style>
          </head>
          <body>
            <!-- Floating control panel in the preview tab -->
            <div class="no-print mb-8 bg-white border border-slate-200 shadow-lg px-6 py-4 rounded-2xl flex items-center gap-4 max-w-4xl w-full">
              <div class="flex-1">
                <h3 class="font-serif font-black text-[#003366] text-sm">Pratinjau Lembar Cetak (PDF)</h3>
                <p class="text-xs text-slate-500 mt-0.5">Silakan periksa tata letak sebelum mencetak atau menyimpan sebagai PDF.</p>
              </div>
              <button onclick="window.print()" class="flex items-center gap-2 px-5 py-2.5 bg-[#003366] hover:bg-[#002244] text-[#D4AF37] font-bold rounded-xl text-xs shadow-md transition-all cursor-pointer">
                Cetak / Simpan PDF
              </button>
              <button onclick="window.close()" class="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-all cursor-pointer">
                Tutup Halaman
              </button>
            </div>

            <div class="w-full max-w-4xl bg-white rounded-2xl shadow-xl p-8 md:p-12 border border-slate-100 print:shadow-none print:border-0 print:p-0">
              ${element.innerHTML}
            </div>

            <script>
              // Automatically trigger the system print dialog once assets and fonts are loaded
              window.addEventListener('load', () => {
                setTimeout(() => {
                  window.print();
                }, 800);
              });
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    } else {
      window.print();
    }
  };

  // Resolve Juri & Peserta Selection Defaults
  const selectedJuri = juri.find(j => j.id === selectedJuriId) || juri.filter(j => j.role === 'Juri')[0];
  const selectedPeserta = peserta.find(p => p.id === selectedPesertaId) || peserta[0];
  const selectedPesertaRankIndex = sortedStandings.findIndex(row => row.peserta.id === selectedPeserta?.id);
  const selectedPesertaRank = selectedPesertaRankIndex !== -1 ? getJuaraName(selectedPesertaRankIndex) : 'Peserta';

  return (
    <div className="space-y-6" id="printing-interface-root">
      {/* Tab select print modes */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap gap-2 print:hidden" id="print-controls">
        <button
          onClick={() => setActivePrintMode('ba')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activePrintMode === 'ba' ? 'bg-[#003366] text-[#D4AF37] border border-[#003366] shadow-sm' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
          id="btn-print-ba"
        >
          <FileText className="w-4 h-4" />
          Cetak Berita Acara
        </button>
        <button
          onClick={() => setActivePrintMode('piagam-juri')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activePrintMode === 'piagam-juri' ? 'bg-[#003366] text-[#D4AF37] border border-[#003366] shadow-sm' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
          id="btn-print-juri-piagam"
        >
          <Award className="w-4 h-4" />
          Cetak Piagam Juri
        </button>
        <button
          onClick={() => setActivePrintMode('piagam-peserta')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activePrintMode === 'piagam-peserta' ? 'bg-[#003366] text-[#D4AF37] border border-[#003366] shadow-sm' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
          id="btn-print-peserta-piagam"
        >
          <Users className="w-4 h-4" />
          Cetak Piagam Peserta
        </button>
      </div>

      {/* Configuration options depending on tab (Print-hidden) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 print:hidden" id="print-config-panel">
        <h3 className="text-base font-serif font-black text-[#003366]">Konfigurasi Lembar Cetak</h3>
        


        {activePrintMode === 'piagam-juri' && (
          <div className="max-w-xs">
            <label className="block text-xs font-bold text-slate-700 mb-1">Pilih Juri Penerima Piagam:</label>
            <select
              value={selectedJuriId}
              onChange={(e) => setSelectedJuriId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden"
              id="select-juri-piagam"
            >
              <option value="">-- Pilih Dewan Juri --</option>
              {activeJuriList.map(j => (
                <option key={j.id} value={j.id}>{j.nama}</option>
              ))}
            </select>
          </div>
        )}

        {activePrintMode === 'piagam-peserta' && (
          <div className="max-w-xs">
            <label className="block text-xs font-bold text-slate-700 mb-1">Pilih Peserta Penerima Piagam:</label>
            <select
              value={selectedPesertaId}
              onChange={(e) => setSelectedPesertaId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden"
              id="select-peserta-piagam"
            >
              <option value="">-- Pilih Peserta --</option>
              {peserta.map(p => (
                <option key={p.id} value={p.id}>{p.nomor} - {p.nama} ({p.sekolah})</option>
              ))}
            </select>
          </div>
        )}

        <div className="pt-3 border-t border-slate-100">
          <button
            onClick={handleTriggerPrint}
            className="flex items-center gap-2 px-6 py-2.5 bg-[#003366] hover:bg-[#002244] text-[#D4AF37] border border-[#D4AF37] font-bold rounded-xl text-sm shadow-md transition-all hover:scale-[1.01] cursor-pointer"
            id="btn-trigger-print-dialog"
          >
            <Printer className="w-4 h-4" />
            Buka Print Dialog (PDF)
          </button>
        </div>
      </div>

      {/* =========================================
          PRINT PREVIEW WRAPPERS & STYLED OUTPUTS
          ========================================= */}
      
      {/* 1. BERITA ACARA CONTAINER */}
      {activePrintMode === 'ba' && (
        <div className="bg-white border border-slate-200 p-8 md:p-12 shadow-md max-w-4xl mx-auto rounded-xl print:shadow-none print:border-0 print:p-0 font-serif" id="print-view-ba">
          {/* Document Header */}
          <div className="text-center space-y-2 border-b-2 border-slate-900 pb-5">
            <h1 className="text-xl md:text-2xl font-bold uppercase tracking-wide text-slate-950">
              BERITA ACARA HASIL PENILAIAN DEWAN JURI
            </h1>
            <h2 className="text-md md:text-lg font-bold uppercase tracking-wide text-slate-800">
              {pengaturan.namaFestival.toUpperCase()} TAHUN 2026
            </h2>
            <p className="text-xs md:text-sm text-slate-600 font-sans italic">
              Tempat Pelaksanaan: {pengaturan.tempatPelaksanaan} • Tanggal: {pengaturan.tanggalPelaksanaan}
            </p>
          </div>

          {/* Document Body */}
          <div className="mt-6 text-sm text-slate-900 leading-relaxed space-y-4">
            <p>
              Pada hari ini <strong>Sabtu</strong> tanggal <strong>lima belas</strong> bulan <strong>Agustus</strong> tahun <strong>Dua Ribu Dua Puluh Enam</strong>, bertempat di {pengaturan.tempatPelaksanaan}, telah dilaksanakan kegiatan penilaian lomba <strong>{pengaturan.namaFestival}</strong> Tingkat Kecamatan {pengaturan.kecamatan}, Kabupaten {pengaturan.kabupaten} untuk Cabang Lomba <strong>Nembang Sunda</strong>.
            </p>
            
            <p>
              Berdasarkan hasil penilaian kumulatif dari seluruh Dewan Juri yang bertugas secara independen dan objektif, maka ditetapkan urutan peringkat juara sebagai berikut:
            </p>

            {/* Winners Listing Table */}
            <table className="w-full text-left border border-slate-900 mt-6 text-xs md:text-sm font-sans">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-900 text-slate-950 font-bold">
                  <th className="p-2 border-r border-slate-900 text-center w-16">Peringkat</th>
                  <th className="p-2 border-r border-slate-900">Predikat</th>
                  <th className="p-2 border-r border-slate-900 text-center w-20">No Urut</th>
                  <th className="p-2 border-r border-slate-900">Nama Lengkap</th>
                  <th className="p-2 border-r border-slate-900">Asal Sekolah</th>
                  <th className="p-2 text-center w-24">Nilai Akhir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900">
                {sortedStandings.slice(0, 6).map((row, idx) => (
                  <tr key={idx} className="border-b border-slate-900">
                    <td className="p-2 border-r border-slate-900 text-center font-bold">{idx + 1}</td>
                    <td className="p-2 border-r border-slate-900 font-semibold">{getJuaraName(idx)}</td>
                    <td className="p-2 border-r border-slate-900 text-center font-mono font-semibold">{row.peserta.nomor}</td>
                    <td className="p-2 border-r border-slate-900 font-bold text-slate-950">{row.peserta.nama}</td>
                    <td className="p-2 border-r border-slate-900 text-slate-700">{row.peserta.sekolah}</td>
                    <td className="p-2 text-center font-extrabold text-slate-950">{row.totalScore.toFixed(2).replace('.', ',')}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="mt-4">
              Demikian Berita Acara ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya dan keputusan Dewan Juri ini bersifat mutlak serta tidak dapat diganggu gugat.
            </p>
          </div>

          {/* Signature Grid */}
          <div className="mt-12 grid grid-cols-2 gap-8 text-sm text-slate-950 font-sans" id="ba-signatures-zone">
            <div className="text-center space-y-16">
              <div>
                <p>Mengetahui,</p>
                <p className="font-bold">Ketua Panitia Pelaksana</p>
              </div>
              <div>
                <p className="font-bold underline capitalize">{pengaturan.ketuaPanitia}</p>
                <p className="text-xs text-slate-500">NIP. {pengaturan.nipKetuaPanitia || '_______________________'}</p>
              </div>
            </div>

            <div className="text-center space-y-16">
              <div>
                <p>Kecamatan {pengaturan.kecamatan}, {pengaturan.tanggalPelaksanaan}</p>
                <p className="font-bold">Ketua Dewan Juri</p>
              </div>
              <div>
                <p className="font-bold underline capitalize">{pengaturan.ketuaDewanJuri}</p>
                <p className="text-xs text-slate-500">NIP. {pengaturan.nipKetuaDewanJuri || '_______________________'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. PIAGAM JURI CONTAINER */}
      {activePrintMode === 'piagam-juri' && selectedJuri && (
        <div className="bg-amber-50/20 border-8 border-double border-amber-400 p-8 md:p-12 shadow-md max-w-4xl mx-auto rounded-2xl relative overflow-hidden print:shadow-none print:border-8 print:p-8 print:bg-white font-serif" id="print-view-piagam-juri">
          {/* Authentic Ornaments */}
          <BatikCorner position="top-left" className="absolute top-2 left-2 w-16 h-16 text-amber-500/80" />
          <BatikCorner position="top-right" className="absolute top-2 right-2 w-16 h-16 text-amber-500/80" />
          <BatikCorner position="bottom-left" className="absolute bottom-2 left-2 w-16 h-16 text-amber-500/80" />
          <BatikCorner position="bottom-right" className="absolute bottom-2 right-2 w-16 h-16 text-amber-500/80" />

          <div className="text-center space-y-6 my-4">
            <div className="flex justify-center items-center opacity-40">
              <BatikCloud className="w-20 h-10 text-amber-500" />
            </div>

            <h1 className="text-3xl md:text-4xl font-extrabold text-[#003366] tracking-wide">
              PIAGAM PENGHARGAAN
            </h1>
            
            <div className="w-3/5 h-0.5 bg-amber-400 mx-auto" />

            <div className="space-y-2 text-slate-700 font-sans">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Diberikan Kepada Dewan Juri:</p>
              <h2 className="text-xl md:text-2xl font-bold font-serif text-slate-900 underline capitalize">
                {selectedJuri.nama}
              </h2>
              <p className="text-xs text-slate-500 font-mono">NIP. {selectedJuri.nip || '-'}</p>
            </div>

            <p className="max-w-xl mx-auto text-sm leading-relaxed text-slate-600 font-sans">
              Atas dedikasi, integritas, dan kontribusi profesionalnya yang luar biasa sebagai <strong>Dewan Juri Penilai</strong> dalam mensukseskan penyelenggaraan <strong>{pengaturan.namaFestival} Tingkat Kecamatan {pengaturan.kecamatan} Cabang Lomba Nembang Sunda</strong> tahun 2026.
            </p>

            <p className="text-xs text-slate-400 font-sans italic">
              Diselenggarakan di {pengaturan.tempatPelaksanaan} pada {pengaturan.tanggalPelaksanaan}
            </p>
          </div>

          {/* Signature Zone */}
          <div className="mt-12 grid grid-cols-2 gap-8 text-xs text-slate-900 font-sans" id="piagam-juri-signatures">
            <div className="text-center space-y-12">
              <div>
                <p>Mengetahui,</p>
                <p className="font-bold">Ketua Panitia Pelaksana</p>
              </div>
              <div>
                <p className="font-bold underline capitalize">{pengaturan.ketuaPanitia}</p>
                <p className="text-[10px] text-slate-500">NIP. {pengaturan.nipKetuaPanitia || '-'}</p>
              </div>
            </div>

            <div className="text-center space-y-12">
              <div>
                <p>Kecamatan {pengaturan.kecamatan}, {pengaturan.tanggalPelaksanaan}</p>
                <p className="font-bold">Ketua Dewan Juri</p>
              </div>
              <div>
                <p className="font-bold underline capitalize">{pengaturan.ketuaDewanJuri}</p>
                <p className="text-[10px] text-slate-500">NIP. {pengaturan.nipKetuaDewanJuri || '-'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. PIAGAM PESERTA CONTAINER */}
      {activePrintMode === 'piagam-peserta' && selectedPeserta && (
        <div className="bg-amber-50/20 border-8 border-double border-amber-400 p-8 md:p-12 shadow-md max-w-4xl mx-auto rounded-2xl relative overflow-hidden print:shadow-none print:border-8 print:p-8 print:bg-white font-serif" id="print-view-piagam-peserta">
          {/* Authentic Ornaments */}
          <BatikCorner position="top-left" className="absolute top-2 left-2 w-16 h-16 text-amber-500/80" />
          <BatikCorner position="top-right" className="absolute top-2 right-2 w-16 h-16 text-amber-500/80" />
          <BatikCorner position="bottom-left" className="absolute bottom-2 left-2 w-16 h-16 text-amber-500/80" />
          <BatikCorner position="bottom-right" className="absolute bottom-2 right-2 w-16 h-16 text-amber-500/80" />

          <div className="text-center space-y-6 my-4">
            <div className="flex justify-center items-center opacity-40">
              <BatikCloud className="w-20 h-10 text-amber-500" />
            </div>

            <h1 className="text-3xl md:text-4xl font-extrabold text-[#003366] tracking-wide">
              PIAGAM PENGHARGAAN
            </h1>
            
            <div className="w-3/5 h-0.5 bg-amber-400 mx-auto" />

            <div className="space-y-2 text-slate-700 font-sans">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Diberikan Kepada:</p>
              <h2 className="text-xl md:text-2xl font-bold font-serif text-slate-900 underline">
                {selectedPeserta.nama}
              </h2>
              <p className="text-sm font-semibold text-[#003366]">{selectedPeserta.sekolah}</p>
            </div>

            <p className="max-w-xl mx-auto text-sm leading-relaxed text-slate-600 font-sans">
              Sebagai <strong>{selectedPesertaRank}</strong> dalam kegiatan Festival Tunas Bahasa Ibu (FTBI) Jenjang Sekolah Dasar Tingkat Kecamatan {pengaturan.kecamatan} Cabang Lomba <strong>Nembang Sunda</strong> tahun 2026.
            </p>

            <p className="text-xs text-slate-400 font-sans italic">
              Diselenggarakan di {pengaturan.tempatPelaksanaan} pada {pengaturan.tanggalPelaksanaan}
            </p>
          </div>

          {/* Signature Zone */}
          <div className="mt-12 grid grid-cols-2 gap-8 text-xs text-slate-900 font-sans" id="piagam-peserta-signatures">
            <div className="text-center space-y-12">
              <div>
                <p>Mengetahui,</p>
                <p className="font-bold">Ketua Panitia Pelaksana</p>
              </div>
              <div>
                <p className="font-bold underline capitalize">{pengaturan.ketuaPanitia}</p>
                <p className="text-[10px] text-slate-500">NIP. {pengaturan.nipKetuaPanitia || '-'}</p>
              </div>
            </div>

            <div className="text-center space-y-12">
              <div>
                <p>Kecamatan {pengaturan.kecamatan}, {pengaturan.tanggalPelaksanaan}</p>
                <p className="font-bold">Ketua Dewan Juri</p>
              </div>
              <div>
                <p className="font-bold underline capitalize">{pengaturan.ketuaDewanJuri}</p>
                <p className="text-[10px] text-slate-500">NIP. {pengaturan.nipKetuaDewanJuri || '-'}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
