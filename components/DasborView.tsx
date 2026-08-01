import React from 'react';
import { Users, CheckCircle, Clock, Trophy, ArrowUp, ArrowDown, BarChart3, TrendingUp } from 'lucide-react';
import { Peserta, Juri, Penilaian } from '../lib/types';
import { BatikCloud } from './BatikOrnament';

interface DasborViewProps {
  peserta: Peserta[];
  juri: Juri[];
  penilaian: Penilaian[];
  onNavigate: (tab: string) => void;
  currentRole: 'Admin' | 'Juri';
}

export const DasborView: React.FC<DasborViewProps> = ({ peserta, juri, penilaian, onNavigate, currentRole }) => {
  // 1. Calculate Statistics
  const totalJuri = juri.filter(j => j.role === 'Juri').length;
  const totalPeserta = peserta.length;

  // Track assessed participants: A participant is "Sudah Dinilai" if ALL active judges have graded them.
  // If no judges exist, it's false.
  const activeJuriList = juri.filter(j => j.role === 'Juri');
  
  const assessedPesertaCount = peserta.filter(p => {
    if (activeJuriList.length === 0) return false;
    const scoresForPeserta = penilaian.filter(n => n.pesertaId === p.id);
    // Checked by all active judges
    return activeJuriList.every(j => scoresForPeserta.some(n => n.juriId === j.id));
  }).length;

  const unassessedPesertaCount = totalPeserta - assessedPesertaCount;

  // Calculate final score for each participant (average of all judges' total scores for them)
  const finalScores = peserta.map(p => {
    const scores = penilaian.filter(n => n.pesertaId === p.id);
    if (scores.length === 0) return 0;
    const sum = scores.reduce((acc, curr) => acc + curr.totalNilai, 0);
    return Math.round((sum / scores.length) * 100) / 100;
  }).filter(score => score > 0);

  const highestScore = finalScores.length > 0 ? Math.max(...finalScores) : 0;
  const lowestScore = finalScores.length > 0 ? Math.min(...finalScores) : 0;
  const averageScore = finalScores.length > 0 
    ? Math.round((finalScores.reduce((acc, curr) => acc + curr, 0) / finalScores.length) * 100) / 100 
    : 0;

  // 2. Prepare Top 5 Participants Data for Chart
  const participantRanking = peserta.map(p => {
    const scores = penilaian.filter(n => n.pesertaId === p.id);
    const avgScore = scores.length > 0 
      ? Math.round((scores.reduce((acc, curr) => acc + curr.totalNilai, 0) / scores.length) * 100) / 100 
      : 0;
    return {
      nama: p.nama,
      sekolah: p.sekolah,
      nomor: p.nomor,
      nilai: avgScore
    };
  })
  .filter(p => p.nilai > 0)
  .sort((a, b) => b.nilai - a.nilai)
  .slice(0, 5);

  const completionRate = totalPeserta > 0 ? Math.round((assessedPesertaCount / totalPeserta) * 100) : 0;

  return (
    <div className="space-y-8 animate-fadeIn" id="dashboard-view-panel">
      {/* Premium Jumbotron welcome banner with Sundanese styling */}
      <div className="bg-gradient-to-br from-[#003366] to-[#002244] text-white rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden border-2 border-[#D4AF37]">
        <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none scale-150 transform translate-x-12 translate-y-12">
          <BatikCloud className="w-96 h-48 text-[#D4AF37]" />
        </div>
        <div className="absolute left-6 top-6 opacity-20">
          <BatikCloud className="w-16 h-8 text-[#D4AF37]" />
        </div>
        
        <div className="relative z-10 max-w-2xl">
          <span className="bg-[#D4AF37]/10 text-[#D4AF37] px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest border border-[#D4AF37]/25">
            dasbor utama
          </span>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#D4AF37] mt-3 leading-tight">
            Sampurasun, Wilujeng Sumping!
          </h2>
          <p className="text-slate-200 text-sm md:text-base mt-2.5 leading-relaxed font-light">
            Sistem Digital Juri Penilaian Festival Tunas Bahasa Ibu (FTBI) SD Tingkat Kecamatan Cabang Lomba Nembang. Kelola data, pantau rekapitulasi nilai juri, dan peroleh klasemen juara secara akurat dan real-time.
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            {currentRole === 'Juri' ? (
              <button
                onClick={() => onNavigate('penilaian')}
                className="bg-[#D4AF37] hover:bg-[#C29D30] text-[#003366] font-black px-6 py-3 rounded-xl text-xs transition-all shadow-lg hover:scale-[1.02] cursor-pointer tracking-wider uppercase"
                id="btn-goto-judging"
              >
                Mulai Penilaian Juri
              </button>
            ) : (
              <>
                <button
                  onClick={() => onNavigate('penilaian')}
                  className="bg-[#D4AF37] hover:bg-[#C29D30] text-[#003366] font-black px-6 py-3 rounded-xl text-xs transition-all shadow-lg hover:scale-[1.02] cursor-pointer tracking-wider uppercase"
                  id="btn-goto-judging-admin"
                >
                  Lihat Input Penilaian
                </button>
                <button
                  onClick={() => onNavigate('data-peserta')}
                  className="bg-white/10 hover:bg-white/15 text-white border border-white/20 font-bold px-6 py-3 rounded-xl text-xs transition-all cursor-pointer tracking-wider uppercase"
                  id="btn-goto-participants"
                >
                  Kelola Data Peserta
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="kpi-cards-grid">
        {/* Total Juri */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:shadow-md transition-all duration-300">
          <div className="p-3 bg-[#003366]/5 text-[#003366] rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Jumlah Juri</p>
            <h4 className="text-2xl font-black text-[#003366] mt-0.5">{totalJuri}</h4>
          </div>
        </div>

        {/* Sudah Dinilai */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:shadow-md transition-all duration-300">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Sudah Dinilai</p>
            <h4 className="text-2xl font-black text-emerald-600 mt-0.5">
              {assessedPesertaCount} <span className="text-xs text-slate-400 font-normal">/ {totalPeserta}</span>
            </h4>
          </div>
        </div>

        {/* Belum Dinilai */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:shadow-md transition-all duration-300">
          <div className="p-3 bg-amber-50 text-[#D4AF37] rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Belum Dinilai</p>
            <h4 className="text-2xl font-black text-[#D4AF37] mt-0.5">
              {unassessedPesertaCount} <span className="text-xs text-slate-400 font-normal">/ {totalPeserta}</span>
            </h4>
          </div>
        </div>

        {/* Rata-Rata Kelas */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex items-center gap-4 hover:shadow-md transition-all duration-300 col-span-2 lg:col-span-1">
          <div className="p-3 bg-[#003366]/5 text-[#003366] rounded-xl">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Rata-Rata Nilai</p>
            <h4 className="text-2xl font-black text-[#003366] mt-0.5">{averageScore.toFixed(2)}</h4>
          </div>
        </div>
      </div>

      {/* Extremes (Highest and Lowest scores) */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-r from-emerald-50/50 to-white p-5 rounded-xl border border-emerald-100/80 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500 text-white rounded-lg">
              <ArrowUp className="w-5 h-5" />
            </div>
            <div>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Nilai Tertinggi</p>
              <p className="text-xl font-black text-emerald-800 mt-0.5">
                {highestScore > 0 ? highestScore.toFixed(2) : '-'}
              </p>
            </div>
          </div>
          <Trophy className="w-8 h-8 text-[#D4AF37] opacity-60 hidden sm:block" />
        </div>

        <div className="bg-gradient-to-r from-rose-50/50 to-white p-5 rounded-xl border border-rose-100/80 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-500 text-white rounded-lg">
              <ArrowDown className="w-5 h-5" />
            </div>
            <div>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Nilai Terendah</p>
              <p className="text-xl font-black text-rose-800 mt-0.5">
                {lowestScore > 0 ? lowestScore.toFixed(2) : '-'}
              </p>
            </div>
          </div>
          <BarChart3 className="w-8 h-8 text-rose-300 opacity-60 hidden sm:block" />
        </div>
      </div>

      {/* Graphs Panel - 100% native SVG and beautifully responsive */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="dashboard-analytics-panel">
        {/* Top 5 Rankings Chart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-serif font-black text-[#003366] flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#D4AF37]" />
              Top 5 Peserta Nilai Tertinggi
            </h3>
            <span className="text-[10px] bg-slate-50 border border-slate-200 text-slate-400 px-2 py-1 rounded font-bold uppercase">real-time</span>
          </div>

          {participantRanking.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-slate-100 rounded-xl">
              <BarChart3 className="w-12 h-12 text-slate-300 mb-2" />
              <p className="text-slate-400 text-sm">Belum ada penilaian yang masuk.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {participantRanking.map((p, idx) => {
                const maxVal = Math.max(...participantRanking.map(pr => pr.nilai));
                // Calculate percentage width for the bar relative to the maximum score to ensure visual balance
                const percent = maxVal > 0 ? (p.nilai / 100) * 100 : 0;
                
                return (
                  <div key={idx} className="space-y-1.5" id={`chart-row-${idx}`}>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className={`w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-black text-white shrink-0 ${
                          idx === 0 ? 'bg-[#D4AF37]' : idx === 1 ? 'bg-slate-400' : idx === 2 ? 'bg-amber-700' : 'bg-[#003366]'
                        }`}>
                          {idx + 1}
                        </span>
                        <span className="font-bold text-slate-700 max-w-[150px] md:max-w-xs truncate">
                          {p.nama}
                        </span>
                        <span className="text-xs text-slate-400 truncate font-light">
                          ({p.sekolah})
                        </span>
                      </div>
                      <span className="font-black text-[#003366] text-right shrink-0">{p.nilai.toFixed(2)}</span>
                    </div>
                    {/* The bar */}
                    <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden relative">
                      <div
                        style={{ width: `${percent}%` }}
                        className={`h-full rounded-full transition-all duration-1000 bg-gradient-to-r ${
                          idx === 0 
                            ? 'from-[#D4AF37] to-[#e5c158]' 
                            : idx === 1 
                              ? 'from-slate-500 to-slate-400' 
                              : idx === 2 
                                ? 'from-amber-700 to-amber-600' 
                                : 'from-[#003366] to-[#004d99]'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Judging Completion Gauge */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-serif font-black text-[#003366] mb-1">
              Progres Penilaian
            </h3>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider mb-6">status pengerjaan juri</p>
          </div>

          <div className="flex justify-center items-center py-4 relative">
            {/* SVG Doughnut gauge */}
            <svg className="w-40 h-40 transform -rotate-90">
              <circle
                cx="80"
                cy="80"
                r="64"
                className="stroke-slate-100 fill-none"
                strokeWidth="10"
              />
              <circle
                cx="80"
                cy="80"
                r="64"
                className="stroke-[#003366] fill-none transition-all duration-1000"
                strokeWidth="10"
                strokeDasharray={`${2 * Math.PI * 64}`}
                strokeDashoffset={`${2 * Math.PI * 64 * (1 - completionRate / 100)}`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-black text-[#003366]">{completionRate}%</span>
              <span className="text-[9px] uppercase font-bold text-slate-400 tracking-widest mt-0.5">Selesai</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 text-center">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Sudah Dinilai</span>
              <span className="text-lg font-black text-emerald-600">{assessedPesertaCount}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Sisa Peserta</span>
              <span className="text-lg font-black text-[#D4AF37]">{unassessedPesertaCount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
