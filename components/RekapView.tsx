import React, { useState } from 'react';
import { Search, Eye, Filter, CheckCircle2, Clock, RotateCcw, BarChart2, ShieldAlert } from 'lucide-react';
import { Peserta, Juri, Penilaian } from '../lib/types';

interface RekapViewProps {
  peserta: Peserta[];
  juri: Juri[];
  penilaian: Penilaian[];
  onResetPenilaian: () => void;
  currentRole: 'Admin' | 'Juri';
  addToast: (type: 'success' | 'warning' | 'error' | 'info', message: string) => void;
  triggerAlert: (type: 'success' | 'warning' | 'error' | 'confirm', title: string, message: string, onConfirm: () => void) => void;
}

export const RekapView: React.FC<RekapViewProps> = ({
  peserta,
  juri,
  penilaian,
  onResetPenilaian,
  currentRole,
  addToast,
  triggerAlert
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Semua' | 'Sudah' | 'Belum'>('Semua');

  const activeJuriList = juri.filter(j => j.role === 'Juri');

  // Helper to check if a participant has been graded by all active judges
  const checkAssessmentStatus = (pesertaId: string) => {
    if (activeJuriList.length === 0) return 'Belum';
    const scores = penilaian.filter(n => n.pesertaId === pesertaId);
    const gradedAll = activeJuriList.every(j => scores.some(n => n.juriId === j.id));
    return gradedAll ? 'Sudah' : 'Belum';
  };

  // Construct the aggregated rows
  const aggregatedData = peserta.map(p => {
    const scores = penilaian.filter(n => n.pesertaId === p.id);
    const status = checkAssessmentStatus(p.id);

    // Calculate averages of aspects across all judges who have graded this participant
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
      status,
      scores, // raw array of scores from various judges
      avgBahasa,
      avgIsi,
      avgPerusahaan,
      totalScore
    };
  });

  // Filter rows
  const filteredData = aggregatedData.filter(row => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = 
      row.peserta.nama.toLowerCase().includes(q) ||
      row.peserta.sekolah.toLowerCase().includes(q) ||
      row.peserta.nomor.includes(q);

    if (statusFilter === 'Semua') return matchesSearch;
    return matchesSearch && row.status === statusFilter;
  }).sort((a, b) => parseInt(a.peserta.nomor) - parseInt(b.peserta.nomor));

  // Admin resetting entire judgment database
  const handleResetClick = () => {
    triggerAlert(
      'confirm',
      'Atur Ulang Seluruh Penilaian?',
      'PERINGATAN: Tindakan ini akan menghapus SELURUH data nilai peserta yang telah dimasukkan oleh semua juri. Data peserta dan data juri tetap dipertahankan.',
      () => {
        onResetPenilaian();
        addToast('success', 'Seluruh data penilaian juri berhasil dikosongkan!');
      }
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fadeIn" id="recap-panel-container">
      {/* Header bar */}
      <div className="p-6 bg-gradient-to-r from-[#003366] to-[#002244] text-white flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-[#D4AF37]">
        <div>
          <h2 className="text-xl font-serif font-black text-[#D4AF37] flex items-center gap-2">
            <BarChart2 className="w-6 h-6 text-[#D4AF37]" />
            Rekapitulasi Penilaian Juri
          </h2>
          <p className="text-slate-300 text-xs mt-1">Rekap nilai rata-rata dari seluruh dewan juri untuk setiap peserta.</p>
        </div>
        
        {currentRole === 'Admin' && (
          <button
            onClick={handleResetClick}
            className="flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white border border-rose-500 rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer hover:scale-[1.01]"
            id="btn-reset-all-grades"
          >
            <RotateCcw className="w-4 h-4" />
            Atur Ulang Penilaian
          </button>
        )}
      </div>

      {/* Control bar filters */}
      <div className="p-4 bg-slate-50 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Cari peserta..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 py-2 w-full bg-white border border-slate-300 rounded-xl text-sm placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#003366] focus:border-[#003366] transition-all text-slate-700"
            id="recap-search-input"
          />
        </div>

        {/* Tab filters */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-bold flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            Status:
          </span>
          <div className="flex bg-slate-200/60 p-1 rounded-xl border border-slate-200">
            {(['Semua', 'Sudah', 'Belum'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  statusFilter === tab 
                    ? 'bg-[#003366] text-[#D4AF37] border border-[#003366] shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                id={`btn-filter-recap-${tab}`}
              >
                {tab === 'Semua' ? 'Semua' : tab === 'Sudah' ? 'Sudah Dinilai' : 'Belum Dinilai'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Explanation of parameters */}
      <div className="bg-[#003366]/5 p-4 border-b border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-600">
        <div className="flex gap-2">
          <span className="font-bold text-[#003366] shrink-0">Bahasa:</span>
          <span>Sesuai EYD Cabang Nembang, mengukur aspek <strong>Vokal (Bobot 40%)</strong></span>
        </div>
        <div className="flex gap-2">
          <span className="font-bold text-[#003366] shrink-0">Isi:</span>
          <span>Sesuai EYD Cabang Nembang, mengukur aspek <strong>Penghayatan (Bobot 35%)</strong></span>
        </div>
        <div className="flex gap-2">
          <span className="font-bold text-[#003366] shrink-0">Perusahaan:</span>
          <span>Istilah aseli dari Performance, mengukur aspek <strong>Penampilan (Bobot 25%)</strong></span>
        </div>
      </div>

      {/* Main Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse" id="recap-table-data">
          <thead>
            <tr className="bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider border-b border-slate-200">
              <th className="py-4 px-6 text-center w-20">No Urut</th>
              <th className="py-4 px-6">Nama Lengkap</th>
              <th className="py-4 px-6">Sekolah Asal</th>
              <th className="py-4 px-6 text-center w-24">Bahasa (Vokal)</th>
              <th className="py-4 px-6 text-center w-24">Isi (Hayati)</th>
              <th className="py-4 px-6 text-center w-24">Perusahaan (Tampil)</th>
              <th className="py-4 px-6 text-center w-28 bg-[#003366]/5">Nilai Akhir</th>
              <th className="py-4 px-6 text-center w-28">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredData.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-16 text-slate-400">
                  <div className="max-w-xs mx-auto">
                    <Search className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                    <p className="font-semibold text-slate-700">Data rekap tidak ditemukan</p>
                    <p className="text-xs text-slate-400">Coba sesuaikan kata kunci pencarian atau saring status di atas.</p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredData.map((row) => {
                const p = row.peserta;
                return (
                  <React.Fragment key={p.id}>
                    {/* Main Row */}
                    <tr className="bg-white font-medium border-b border-slate-100" id={`recap-main-row-${p.id}`}>
                      <td className="py-4 px-6 text-center font-extrabold text-[#003366]">
                        <span className="bg-[#003366]/5 border border-[#003366]/10 text-[#003366] px-2.5 py-0.5 rounded-lg text-xs">
                          {p.nomor}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div>
                          <p className="font-bold text-slate-800 leading-snug">{p.nama}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">Penilai: {row.scores.length} / {activeJuriList.length} Juri</p>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-slate-500">{p.sekolah}</td>
                      <td className="py-4 px-6 text-center font-bold text-slate-700">
                        {row.scores.length > 0 ? row.avgBahasa.toFixed(2) : '-'}
                      </td>
                      <td className="py-4 px-6 text-center font-bold text-slate-700">
                        {row.scores.length > 0 ? row.avgIsi.toFixed(2) : '-'}
                      </td>
                      <td className="py-4 px-6 text-center font-bold text-slate-700">
                        {row.scores.length > 0 ? row.avgPerusahaan.toFixed(2) : '-'}
                      </td>
                      <td className="py-4 px-6 text-center font-extrabold text-[#003366] bg-[#003366]/5">
                        {row.scores.length > 0 ? row.totalScore.toFixed(2).replace('.', ',') : '-'}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                          row.status === 'Sudah' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                            : 'bg-amber-50 text-amber-700 border border-amber-100'
                        }`}>
                          {row.status === 'Sudah' ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                              Lengkap
                            </>
                          ) : (
                            <>
                              <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                              Belum Lengkap
                            </>
                          )}
                        </span>
                      </td>
                    </tr>
                    
                    {/* Collapsible/Detail scoring sub-rows from each judge */}
                    {row.scores.length > 0 && (
                      <tr className="bg-slate-50/40" id={`recap-detail-row-${p.id}`}>
                        <td colSpan={8} className="py-2.5 px-6 border-b border-slate-100">
                          <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-inner space-y-1.5">
                            <p className="text-[10px] font-bold text-[#003366] uppercase tracking-widest px-2 mb-1">Rincian Penilaian Juri:</p>
                            {row.scores.map((score, sidx) => {
                              const sVokal = ((score.vokal.artikulasi + score.vokal.teknikNembang + score.vokal.pedotan) / 3).toFixed(2);
                              const sPenghayatan = ((score.penghayatan.penjiwaanIsi + score.penghayatan.improvisasi) / 2).toFixed(2);
                              const sPenampilan = ((score.penampilan.mimikGestur + score.penampilan.penguasaanPanggung) / 2).toFixed(2);
                              
                              return (
                                <div key={sidx} className="flex flex-wrap items-center justify-between text-xs py-1.5 px-2 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 rounded-lg">
                                  <div className="flex items-center gap-1">
                                    <span className="font-semibold text-slate-700 capitalize">{score.juriNama}</span>
                                    <span className="text-[10px] text-slate-400">({score.juriId})</span>
                                  </div>
                                  <div className="flex gap-4 text-slate-500 font-medium">
                                    <span>Vokal: <strong className="text-slate-700">{sVokal}</strong></span>
                                    <span>Hayati: <strong className="text-slate-700">{sPenghayatan}</strong></span>
                                    <span>Tampil: <strong className="text-slate-700">{sPenampilan}</strong></span>
                                    <span>Total: <strong className="text-[#003366] font-bold">{score.totalNilai.toFixed(2)}</strong></span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
