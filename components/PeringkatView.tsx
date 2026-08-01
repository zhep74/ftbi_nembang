import React from 'react';
import { Medal, Trophy, Download, Award, ShieldAlert, Star } from 'lucide-react';
import { Peserta, Juri, Penilaian } from '../lib/types';

interface PeringkatViewProps {
  peserta: Peserta[];
  juri: Juri[];
  penilaian: Penilaian[];
  addToast: (type: 'success' | 'warning' | 'error' | 'info', message: string) => void;
}

export const PeringkatView: React.FC<PeringkatViewProps> = ({ peserta, juri, penilaian, addToast }) => {
  const activeJuriList = juri.filter(j => j.role === 'Juri');

  // 1. Group scores and calculate averages for each participant
  const standingsData = peserta.map(p => {
    const scores = penilaian.filter(n => n.pesertaId === p.id);
    
    let avgBahasa = 0;
    let avgIsi = 0;
    let avgPerusahaan = 0;
    let totalScore = 0;

    if (scores.length > 0) {
      // Calculate average aspects across all judges
      const sumBahasa = scores.reduce((sum, n) => sum + ((n.vokal.artikulasi + n.vokal.teknikNembang + n.vokal.pedotan) / 3), 0);
      const sumIsi = scores.reduce((sum, n) => sum + ((n.penghayatan.penjiwaanIsi + n.penghayatan.improvisasi) / 2), 0);
      const sumPerusahaan = scores.reduce((sum, n) => sum + ((n.penampilan.mimikGestur + n.penampilan.penguasaanPanggung) / 2), 0);
      
      avgBahasa = Math.round((sumBahasa / scores.length) * 100) / 100;
      avgIsi = Math.round((sumIsi / scores.length) * 100) / 100;
      avgPerusahaan = Math.round((sumPerusahaan / scores.length) * 100) / 100;
      
      // Average of final weighted total scores from all judges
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

  // 2. TIEBREAKER SORTING ALGORITHM
  // - Sorted by total score descending
  // - If equal, sorted by Bahasa (Vokal) descending
  // - If equal, sorted by Isi (Penghayatan) descending
  // - If equal, sorted by Perusahaan (Penampilan) descending
  // - If equal, smaller participant number (nomor) wins
  const sortedStandings = [...standingsData].sort((a, b) => {
    // A. Total Score
    if (b.totalScore !== a.totalScore) {
      return b.totalScore - a.totalScore;
    }
    // B. Bahasa (Vokal)
    if (b.avgBahasa !== a.avgBahasa) {
      return b.avgBahasa - a.avgBahasa;
    }
    // C. Isi (Penghayatan)
    if (b.avgIsi !== a.avgIsi) {
      return b.avgIsi - a.avgIsi;
    }
    // D. Perusahaan (Penampilan)
    if (b.avgPerusahaan !== a.avgPerusahaan) {
      return b.avgPerusahaan - a.avgPerusahaan;
    }
    // E. Participant Number
    return parseInt(a.peserta.nomor) - parseInt(b.peserta.nomor);
  });

  // Helper to resolve rank names (Juara I, II, III, Harapan I, II, III)
  const getJuaraLabel = (index: number) => {
    if (index === 0) return { label: "Juara I", color: "bg-amber-100 text-amber-800 border-amber-300", trophy: "text-amber-500" };
    if (index === 1) return { label: "Juara II", color: "bg-slate-100 text-slate-800 border-slate-300", trophy: "text-slate-400" };
    if (index === 2) return { label: "Juara III", color: "bg-amber-50 text-amber-900 border-amber-200", trophy: "text-amber-700" };
    if (index === 3) return { label: "Harapan I", color: "bg-blue-50 text-blue-800 border-blue-200", trophy: "text-blue-500" };
    if (index === 4) return { label: "Harapan II", color: "bg-blue-50 text-blue-800 border-blue-200", trophy: "text-blue-400" };
    if (index === 5) return { label: "Harapan III", color: "bg-blue-50 text-blue-800 border-blue-200", trophy: "text-blue-300" };
    return null;
  };

  const handleExportCSV = () => {
    if (sortedStandings.length === 0) {
      addToast('warning', 'Tidak ada data klasemen untuk diekspor.');
      return;
    }

    const headers = ['Peringkat', 'Predikat', 'Nomor Peserta', 'Nama Peserta', 'Sekolah Asal', 'Rata-Rata Bahasa', 'Rata-Rata Isi', 'Rata-Rata Perusahaan', 'Nilai Akhir'];
    const rows = sortedStandings.map((row, idx) => {
      const pred = getJuaraLabel(idx)?.label || '-';
      return [
        (idx + 1).toString(),
        pred,
        row.peserta.nomor,
        row.peserta.nama,
        row.peserta.sekolah,
        row.avgBahasa.toFixed(2),
        row.avgIsi.toFixed(2),
        row.avgPerusahaan.toFixed(2),
        row.totalScore.toFixed(2)
      ];
    });

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF"
      + [headers.join(','), ...rows.map(r => r.map(val => `"${val.replace(/"/g, '""')}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Klasemen_Peringkat_FTBI_Nembang_2026.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('success', 'Hasil klasemen juara berhasil diunduh!');
  };

  return (
    <div className="space-y-6 animate-fadeIn" id="standings-panel-root">
      {/* Top Champions Podium Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="standings-top-podium">
        {/* Juara 2 (Left) */}
        {sortedStandings.length > 1 && (
          <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-xs p-6 text-center flex flex-col justify-between relative overflow-hidden order-2 md:order-1 mt-4 md:mt-8">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-slate-300" />
            <div>
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-slate-100 text-slate-500 border border-slate-200 shadow-inner mb-3">
                <Trophy className="h-6 w-6 text-slate-400" />
              </div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest bg-slate-50 border border-slate-200 px-2.5 py-0.5 rounded-full text-slate-500">
                Juara II
              </span>
              <h3 className="text-base font-bold text-slate-800 mt-4 leading-tight truncate">
                {sortedStandings[1].peserta.nama}
              </h3>
              <p className="text-xs text-slate-400 font-medium truncate mt-0.5">{sortedStandings[1].peserta.sekolah}</p>
            </div>
            <div className="mt-6 border-t border-slate-100 pt-3 flex justify-between items-center text-xs">
              <span className="text-slate-400 font-medium">Nilai Akhir:</span>
              <span className="font-extrabold text-slate-700 text-base">{sortedStandings[1].totalScore.toFixed(2).replace('.', ',')}</span>
            </div>
          </div>
        )}

        {/* Juara 1 (Center / Peak) */}
        {sortedStandings.length > 0 && (
          <div className="bg-gradient-to-b from-amber-50 to-white rounded-2xl border-2 border-amber-400 shadow-md p-6 text-center flex flex-col justify-between relative overflow-hidden order-1 md:order-2 scale-100 md:scale-105 z-10">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-amber-500" />
            <div className="absolute top-2 right-2 opacity-5">
              <Trophy className="w-24 h-24 text-amber-500" />
            </div>
            <div>
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-amber-100 text-amber-600 border-2 border-amber-300 shadow-sm mb-3 animate-pulse">
                <Trophy className="h-9 w-9 text-amber-500" />
              </div>
              <span className="text-xs font-extrabold uppercase tracking-widest bg-amber-200 border border-amber-400 px-3 py-0.5 rounded-full text-amber-900 shadow-xs">
                Juara I
              </span>
              <h3 className="text-lg font-serif font-bold text-blue-950 mt-4 leading-tight truncate">
                {sortedStandings[0].peserta.nama}
              </h3>
              <p className="text-xs text-slate-500 font-medium truncate mt-0.5">{sortedStandings[0].peserta.sekolah}</p>
            </div>
            <div className="mt-6 border-t border-amber-100 pt-3 flex justify-between items-center text-xs">
              <span className="text-amber-700 font-bold">Nilai Akhir:</span>
              <span className="font-black text-amber-600 text-xl">{sortedStandings[0].totalScore.toFixed(2).replace('.', ',')}</span>
            </div>
          </div>
        )}

        {/* Juara 3 (Right) */}
        {sortedStandings.length > 2 && (
          <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-xs p-6 text-center flex flex-col justify-between relative overflow-hidden order-3 md:order-3 mt-4 md:mt-8">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-amber-700" />
            <div>
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-amber-50 text-amber-800 border border-amber-200 shadow-inner mb-3">
                <Trophy className="h-6 w-6 text-amber-700" />
              </div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full text-amber-800">
                Juara III
              </span>
              <h3 className="text-base font-bold text-slate-800 mt-4 leading-tight truncate">
                {sortedStandings[2].peserta.nama}
              </h3>
              <p className="text-xs text-slate-400 font-medium truncate mt-0.5">{sortedStandings[2].peserta.sekolah}</p>
            </div>
            <div className="mt-6 border-t border-slate-100 pt-3 flex justify-between items-center text-xs">
              <span className="text-slate-400 font-medium">Nilai Akhir:</span>
              <span className="font-extrabold text-slate-700 text-base">{sortedStandings[2].totalScore.toFixed(2).replace('.', ',')}</span>
            </div>
          </div>
        )}
      </div>

      {/* Complete Rankings Standings Grid */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" id="standings-table-panel">
        <div className="p-6 bg-gradient-to-r from-blue-900 to-indigo-950 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-400">
          <div>
            <h2 className="text-xl font-serif font-bold text-amber-400 flex items-center gap-2">
              <Medal className="w-6 h-6 text-amber-400" />
              Klasemen Peringkat Juara Resmi
            </h2>
            <p className="text-slate-300 text-xs mt-1">
              Hasil akumulasi nilai juri yang telah diurutkan berdasarkan parameter prioritas tiebreaker.
            </p>
          </div>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-blue-950 rounded-xl text-sm font-bold transition-all shadow-md cursor-pointer self-start md:self-auto"
            id="btn-export-standings"
          >
            <Download className="w-4 h-4" />
            Unduh Hasil Klasemen
          </button>
        </div>

        {/* Informative notification on tiebreaker rules */}
        <div className="bg-slate-50 border-b border-slate-100 p-4 flex gap-3 text-xs text-slate-600">
          <ShieldAlert className="w-5 h-5 text-blue-900 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-blue-900">Sistem Pemecah Nilai Sama (Tiebreaker):</p>
            <p className="mt-1 leading-relaxed">
              Jika Nilai Akhir sama, pemenang ditentukan berdasarkan urutan prioritas: 
              <strong> 1. Rata-Rata Bahasa (Vokal)</strong> → 
              <strong> 2. Rata-Rata Isi (Penghayatan)</strong> → 
              <strong> 3. Rata-Rata Perusahaan (Penampilan)</strong> → 
              <strong> 4. Nomor Urut Peserta Lebih Kecil</strong>.
            </p>
          </div>
        </div>

        {/* Standings table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse" id="standings-grid-table">
            <thead>
              <tr className="bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider border-b border-slate-200">
                <th className="py-4 px-6 text-center w-24">Peringkat</th>
                <th className="py-4 px-6">Predikat</th>
                <th className="py-4 px-6 text-center w-24">No Urut</th>
                <th className="py-4 px-6">Nama Peserta</th>
                <th className="py-4 px-6">Sekolah Asal</th>
                <th className="py-4 px-6 text-center w-24">Rerata Bahasa</th>
                <th className="py-4 px-6 text-center w-24">Rerata Isi</th>
                <th className="py-4 px-6 text-center w-24">Rerata Tampil</th>
                <th className="py-4 px-6 text-center w-28 bg-blue-50/20">Nilai Akhir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {sortedStandings.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-16 text-slate-400">
                    <p className="font-semibold text-slate-600">Belum ada data nilai juri</p>
                    <p className="text-xs text-slate-400 mt-1">Segera berikan penilaian di menu {'"Penilaian"'} untuk mengaktifkan klasemen juara.</p>
                  </td>
                </tr>
              ) : (
                sortedStandings.map((row, idx) => {
                  const predikat = getJuaraLabel(idx);
                  const p = row.peserta;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors" id={`row-standing-${p.id}`}>
                      {/* Peringkat number */}
                      <td className="py-4 px-6 text-center font-black text-slate-800">
                        {idx + 1}
                      </td>
                      
                      {/* Predikat */}
                      <td className="py-4 px-6">
                        {predikat ? (
                          <span className={`inline-block px-2.5 py-0.5 rounded-lg text-xs font-extrabold border shadow-xs ${predikat.color}`}>
                            {predikat.label}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs">Harapan</span>
                        )}
                      </td>

                      {/* No Urut */}
                      <td className="py-4 px-6 text-center font-bold text-blue-900">
                        <span className="bg-blue-50 border border-blue-100 text-blue-900 px-2.5 py-0.5 rounded-lg text-xs">
                          {p.nomor}
                        </span>
                      </td>

                      {/* Nama */}
                      <td className="py-4 px-6 font-bold text-slate-800">
                        {p.nama}
                      </td>

                      {/* Sekolah */}
                      <td className="py-4 px-6 text-slate-500 font-medium">
                        {p.sekolah}
                      </td>

                      {/* Bahasa */}
                      <td className="py-4 px-6 text-center text-slate-600 font-medium">
                        {row.scoredCount > 0 ? row.avgBahasa.toFixed(2) : '-'}
                      </td>

                      {/* Isi */}
                      <td className="py-4 px-6 text-center text-slate-600 font-medium">
                        {row.scoredCount > 0 ? row.avgIsi.toFixed(2) : '-'}
                      </td>

                      {/* Tampil */}
                      <td className="py-4 px-6 text-center text-slate-600 font-medium">
                        {row.scoredCount > 0 ? row.avgPerusahaan.toFixed(2) : '-'}
                      </td>

                      {/* Nilai Akhir */}
                      <td className="py-4 px-6 text-center font-black text-blue-950 bg-blue-50/10">
                        {row.scoredCount > 0 ? row.totalScore.toFixed(2).replace('.', ',') : '-'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
