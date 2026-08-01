import React, { useState, useEffect } from 'react';
import { Search, Medal, Music, Star, Award, RotateCcw, Save, ArrowRight, CornerUpLeft, CheckSquare, ClipboardList } from 'lucide-react';
import { Peserta, Juri, Penilaian } from '../lib/types';
import { calculateWeightedTotal } from '../lib/default-data';

interface PenilaianViewProps {
  peserta: Peserta[];
  currentJuri: Juri;
  penilaian: Penilaian[];
  onSavePenilaian: (p: Penilaian) => void;
  addToast: (type: 'success' | 'warning' | 'error' | 'info', message: string) => void;
  triggerAlert: (type: 'success' | 'warning' | 'error' | 'confirm', title: string, message: string, onConfirm: () => void) => void;
}

export const PenilaianView: React.FC<PenilaianViewProps> = ({
  peserta,
  currentJuri,
  penilaian,
  onSavePenilaian,
  addToast,
  triggerAlert
}) => {
  const [selectedPeserta, setSelectedPeserta] = useState<Peserta | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // 1. Scoring form states (Defaulting to 0/empty)
  // Vokal (40%)
  const [vArtikulasi, setVArtikulasi] = useState<string>('');
  const [vTeknik, setVTeknik] = useState<string>('');
  const [vPedotan, setVPedotan] = useState<string>('');

  // Penghayatan (35%)
  const [hPenjiwaan, setHPenjiwaan] = useState<string>('');
  const [hImprovisasi, setHImprovisasi] = useState<string>('');

  // Penampilan (25%)
  const [pMimik, setPMimik] = useState<string>('');
  const [pPenguasaan, setPPenguasaan] = useState<string>('');

  // 2. Load existing scores if previously saved by this judge
  useEffect(() => {
    if (selectedPeserta) {
      const existing = penilaian.find(
        n => n.pesertaId === selectedPeserta.id && n.juriId === currentJuri.id
      );

      setTimeout(() => {
        if (existing) {
          setVArtikulasi(existing.vokal.artikulasi.toString());
          setVTeknik(existing.vokal.teknikNembang.toString());
          setVPedotan(existing.vokal.pedotan.toString());
          setHPenjiwaan(existing.penghayatan.penjiwaanIsi.toString());
          setHImprovisasi(existing.penghayatan.improvisasi.toString());
          setPMimik(existing.penampilan.mimikGestur.toString());
          setPPenguasaan(existing.penampilan.penguasaanPanggung.toString());
        } else {
          // Reset to empty strings for fresh scores
          setVArtikulasi('');
          setVTeknik('');
          setVPedotan('');
          setHPenjiwaan('');
          setHImprovisasi('');
          setPMimik('');
          setPPenguasaan('');
        }
      }, 0);
    }
  }, [selectedPeserta, penilaian, currentJuri]);

  // 3. Helper to determine status for a participant under current judge
  const getStatus = (pesertaId: string) => {
    const scored = penilaian.some(n => n.pesertaId === pesertaId && n.juriId === currentJuri.id);
    return scored ? 'Sudah Dinilai' : 'Belum Dinilai';
  };

  // 4. Calculate Weighted Averages
  const numArtikulasi = parseFloat(vArtikulasi) || 0;
  const numTeknik = parseFloat(vTeknik) || 0;
  const numPedotan = parseFloat(vPedotan) || 0;
  const numPenjiwaan = parseFloat(hPenjiwaan) || 0;
  const numImprovisasi = parseFloat(hImprovisasi) || 0;
  const numMimik = parseFloat(pMimik) || 0;
  const numPenguasaan = parseFloat(pPenguasaan) || 0;

  const avgVokal = (numArtikulasi + numTeknik + numPedotan) / 3 || 0;
  const avgPenghayatan = (numPenjiwaan + numImprovisasi) / 2 || 0;
  const avgPenampilan = (numMimik + numPenguasaan) / 2 || 0;

  const calculatedTotal = (avgVokal * 0.40) + (avgPenghayatan * 0.35) + (avgPenampilan * 0.25);
  const displayTotal = Math.round(calculatedTotal * 100) / 100;

  // 5. Form validation & save helper
  const validateForm = (): boolean => {
    const values = [vArtikulasi, vTeknik, vPedotan, hPenjiwaan, hImprovisasi, pMimik, pPenguasaan];
    
    // Check if any field is empty or blank
    if (values.some(v => v.trim() === '')) {
      triggerAlert(
        'warning',
        'Nilai Belum Lengkap',
        'Masih ada nilai yang belum diisi. Harap lengkapi semua aspek penilaian sebelum menyimpan.',
        () => {}
      );
      return false;
    }

    // Check bounds (1–100)
    const numbers = [numArtikulasi, numTeknik, numPedotan, numPenjiwaan, numImprovisasi, numMimik, numPenguasaan];
    if (numbers.some(n => n < 1 || n > 100)) {
      triggerAlert(
        'warning',
        'Validasi Nilai Gagal',
        'Seluruh nilai aspek wajib bernilai antara rentang 1 sampai 100.',
        () => {}
      );
      return false;
    }

    return true;
  };

  const handleSave = (silent: boolean = false): boolean => {
    if (!selectedPeserta) return false;
    if (!validateForm()) return false;

    const key = `${selectedPeserta.id}_${currentJuri.id}`;
    const payload: Penilaian = {
      id: key,
      pesertaId: selectedPeserta.id,
      juriId: currentJuri.id,
      juriNama: currentJuri.nama,
      vokal: {
        artikulasi: numArtikulasi,
        teknikNembang: numTeknik,
        pedotan: numPedotan
      },
      penghayatan: {
        penjiwaanIsi: numPenjiwaan,
        penjiwaanMusikalitas: numPenjiwaan, // Used as joint sub-field
        improvisasi: numImprovisasi
      },
      penampilan: {
        mimikGestur: numMimik,
        penguasaanPanggung: numPenguasaan
      },
      totalNilai: displayTotal,
      updatedAt: new Date().toISOString()
    };

    onSavePenilaian(payload);
    if (!silent) {
      addToast('success', `Berhasil menyimpan nilai untuk "${selectedPeserta.nama}"!`);
    }
    return true;
  };

  // Save and proceed to next participant automatically
  const handleSaveAndNext = () => {
    if (!selectedPeserta) return;
    const success = handleSave(true);
    if (!success) return;

    // Find next participant in the list who hasn't been graded or just next in order
    const currentIndex = filteredPeserta.findIndex(p => p.id === selectedPeserta.id);
    const nextPeserta = filteredPeserta[currentIndex + 1] || filteredPeserta[0]; // Loop back if at the end

    if (nextPeserta && nextPeserta.id !== selectedPeserta.id) {
      setSelectedPeserta(nextPeserta);
      addToast('success', `Nilai tersimpan! Beralih ke peserta berikutnya.`);
    } else {
      setSelectedPeserta(null);
      addToast('success', `Nilai tersimpan! Seluruh data peserta telah selesai dinilai.`);
    }
  };

  const handleResetScores = () => {
    triggerAlert(
      'confirm',
      'Atur Ulang Form?',
      'Apakah Anda yakin ingin mengosongkan kembali seluruh kolom nilai pada form ini?',
      () => {
        setVArtikulasi('');
        setVTeknik('');
        setVPedotan('');
        setHPenjiwaan('');
        setHImprovisasi('');
        setPMimik('');
        setPPenguasaan('');
        addToast('info', 'Kolom input nilai dikosongkan.');
      }
    );
  };

  const filteredPeserta = peserta.filter(p => {
    const q = searchQuery.toLowerCase();
    return p.nama.toLowerCase().includes(q) || p.sekolah.toLowerCase().includes(q) || p.nomor.includes(q);
  }).sort((a, b) => parseInt(a.nomor) - parseInt(b.nomor));

  return (
    <div className="space-y-6" id="judging-view-container">
      {/* 1. SELECTION SCREEN */}
      {!selectedPeserta ? (
        <div className="space-y-6 animate-fadeIn" id="participants-grid-selector">
          <div className="bg-gradient-to-r from-[#003366] to-[#002244] text-white p-6 rounded-2xl border-2 border-[#D4AF37] shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-serif font-black text-[#D4AF37] flex items-center gap-2">
                <ClipboardList className="w-6 h-6 text-[#D4AF37]" />
                Lembar Input Nilai Juri
              </h2>
              <p className="text-slate-300 text-xs mt-1">
                Halo, <strong>{currentJuri.nama}</strong>. Silakan pilih peserta di bawah untuk memulai penilaian aspek.
              </p>
            </div>
            {/* Search */}
            <div className="relative max-w-xs w-full">
              <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
              <input
                type="text"
                placeholder="Cari peserta..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 w-full bg-white/10 border border-white/20 rounded-xl text-sm placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-[#D4AF37] text-white"
                id="select-participant-search"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="participants-cards-grid">
            {filteredPeserta.length === 0 ? (
              <div className="col-span-full bg-white text-center py-16 rounded-2xl border border-slate-200">
                <Search className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <p className="text-slate-400 font-medium">Tidak ada peserta yang ditemukan.</p>
              </div>
            ) : (
              filteredPeserta.map((p) => {
                const status = getStatus(p.id);
                const score = penilaian.find(n => n.pesertaId === p.id && n.juriId === currentJuri.id)?.totalNilai;

                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedPeserta(p)}
                    className="bg-white hover:bg-slate-50/50 rounded-2xl border-2 border-slate-200/80 hover:border-[#D4AF37] transition-all p-5 cursor-pointer flex flex-col justify-between shadow-xs hover:shadow-md hover:scale-[1.01] group relative overflow-hidden duration-300"
                    id={`card-judging-peserta-${p.id}`}
                  >
                    {/* Small batik decor in card corner */}
                    <div className="absolute top-0 right-0 w-8 h-8 opacity-5 text-amber-600">
                      <Music className="w-full h-full" />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="bg-[#003366]/5 border border-[#003366]/10 text-[#003366] px-2.5 py-1 rounded-xl text-xs font-black font-mono shadow-xs">
                          NO: {p.nomor}
                        </span>
                        <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          status === 'Sudah Dinilai' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                            : 'bg-amber-50 text-amber-700 border border-amber-100'
                        }`}>
                          {status}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-800 group-hover:text-[#003366] transition-colors leading-snug">
                        {p.nama}
                      </h3>
                      <p className="text-slate-500 text-xs mt-1.5 font-medium">{p.sekolah}</p>
                      <p className="text-slate-400 text-[11px] mt-0.5">Cabang: {p.cabangLomba} • Pendamping: {p.namaPendamping}</p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                      {score !== undefined ? (
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-slate-400 font-medium">Nilai Anda:</span>
                          <span className="text-sm font-black text-[#003366]">{score.toFixed(2)}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic font-medium">Belum diberi nilai</span>
                      )}
                      
                      <span className="text-xs font-bold text-[#D4AF37] flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                        Beri Nilai <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* 2. ACTIVE JUDGING CARD AND FORM SCREEN */
        <div className="space-y-6 animate-fadeIn" id="scoring-panel-interface">
          {/* Back button */}
          <button
            onClick={() => setSelectedPeserta(null)}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
            id="btn-back-to-grid"
          >
            <CornerUpLeft className="w-4 h-4" />
            Kembali ke Daftar Peserta
          </button>

          {/* Participant Info Header Card */}
          <div className="bg-white rounded-2xl border-2 border-[#D4AF37] p-6 shadow-md relative overflow-hidden" id="participant-identity-header">
            {/* Traditional border strip at top */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#D4AF37]" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 bg-[#003366] border-2 border-[#D4AF37] text-[#D4AF37] flex items-center justify-center rounded-xl shrink-0 font-black text-lg shadow-sm">
                  {selectedPeserta.nomor}
                </div>
                <div>
                  <h3 className="text-lg font-serif font-bold text-[#003366] leading-tight">
                    {selectedPeserta.nama}
                  </h3>
                  <p className="text-slate-500 text-xs font-semibold mt-0.5">{selectedPeserta.sekolah}</p>
                  <p className="text-slate-400 text-[11px] mt-1">
                    Kecamatan: {selectedPeserta.kecamatan} • Lomba: <span className="text-[#003366] font-bold">{selectedPeserta.cabangLomba}</span> • Pendamping: {selectedPeserta.namaPendamping}
                  </p>
                </div>
              </div>

              {/* Total Score Display Meter */}
              <div className="bg-[#003366]/5 border border-[#003366]/10 rounded-2xl px-6 py-3 text-center md:text-right shadow-xs shrink-0 flex flex-col justify-center">
                <span className="text-[10px] font-bold text-[#003366] uppercase tracking-widest block">Total Nilai Akhir</span>
                <span className="text-3xl font-black text-[#003366] tracking-tight mt-0.5">
                  {displayTotal.toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>
          </div>

          {/* Core Scoring Form Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="ftbi-scoring-grid-form">
            {/* Category 1: VOKAL (40%) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between">
              <div>
                <div className="p-4 bg-[#003366] text-white border-b border-[#D4AF37] flex items-center justify-between">
                  <h4 className="text-sm font-serif font-bold text-[#D4AF37] flex items-center gap-1.5">
                    <Music className="w-4 h-4" />
                    1. Aspek Vokal
                  </h4>
                  <span className="bg-[#D4AF37] text-[#003366] font-black text-[10px] px-2.5 py-0.5 rounded-full shadow-xs">BOBOT 40%</span>
                </div>
                
                <div className="p-5 space-y-4">
                  {/* Artikulasi */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 leading-snug">
                      Artikulasi * <span className="text-slate-400 font-normal">(Materi kejernihan lafal Sunda)</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      required
                      placeholder="Input Nilai 1 - 100"
                      value={vArtikulasi}
                      onChange={(e) => setVArtikulasi(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 font-bold focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                      id="input-vokal-artikulasi"
                    />
                  </div>

                  {/* Teknik Nembang */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 leading-snug">
                      Teknik Nembang * <span className="text-slate-400 font-normal">(Sora, cengkok, & kontrol nada)</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      required
                      placeholder="Input Nilai 1 - 100"
                      value={vTeknik}
                      onChange={(e) => setVTeknik(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 font-bold focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                      id="input-vokal-teknik"
                    />
                  </div>

                  {/* Pedotan */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 leading-snug">
                      Pedotan * <span className="text-slate-400 font-normal">(Pugeran & pemenggalan bait lagu)</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      required
                      placeholder="Input Nilai 1 - 100"
                      value={vPedotan}
                      onChange={(e) => setVPedotan(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 font-bold focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                      id="input-vokal-pedotan"
                    />
                  </div>
                </div>
              </div>

              {/* Sub-average Indicator */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500 font-medium">
                <span>Rata-Rata Aspek Vokal:</span>
                <span className="font-extrabold text-[#003366]">{avgVokal.toFixed(2)}</span>
              </div>
            </div>

            {/* Category 2: PENGHAYATAN (35%) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between">
              <div>
                <div className="p-4 bg-[#003366] text-white border-b border-[#D4AF37] flex items-center justify-between">
                  <h4 className="text-sm font-serif font-bold text-[#D4AF37] flex items-center gap-1.5">
                    <Star className="w-4 h-4" />
                    2. Aspek Penghayatan
                  </h4>
                  <span className="bg-[#D4AF37] text-[#003366] font-black text-[10px] px-2.5 py-0.5 rounded-full shadow-xs">BOBOT 35%</span>
                </div>
                
                <div className="p-5 space-y-4">
                  {/* Penjiwaan Isi Rumpaka & Musikalitas */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 leading-snug">
                      Penjiwaan Rumpaka & Musikalitas *
                    </label>
                    <textarea
                      rows={1}
                      disabled
                      value="Penjiwaan isi rumpaka & keselarasan musik pengiring"
                      className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-[11px] text-slate-500 resize-none leading-relaxed"
                    />
                    <input
                      type="number"
                      min="1"
                      max="100"
                      required
                      placeholder="Input Nilai 1 - 100"
                      value={hPenjiwaan}
                      onChange={(e) => setHPenjiwaan(e.target.value)}
                      className="w-full mt-1.5 px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 font-bold focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                      id="input-penghayatan-rumpaka"
                    />
                  </div>

                  {/* Improvisasi */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 leading-snug">
                      Improvisasi Lagu * <span className="text-slate-400 font-normal">(Kreativitas harmonisasi)</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      required
                      placeholder="Input Nilai 1 - 100"
                      value={hImprovisasi}
                      onChange={(e) => setHImprovisasi(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 font-bold focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                      id="input-penghayatan-improvisasi"
                    />
                  </div>
                </div>
              </div>

              {/* Sub-average Indicator */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500 font-medium">
                <span>Rata-Rata Aspek Penghayatan:</span>
                <span className="font-extrabold text-[#003366]">{avgPenghayatan.toFixed(2)}</span>
              </div>
            </div>

            {/* Category 3: PENAMPILAN (25%) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between">
              <div>
                <div className="p-4 bg-[#003366] text-white border-b border-[#D4AF37] flex items-center justify-between">
                  <h4 className="text-sm font-serif font-bold text-[#D4AF37] flex items-center gap-1.5">
                    <Award className="w-4 h-4" />
                    3. Aspek Penampilan
                  </h4>
                  <span className="bg-[#D4AF37] text-[#003366] font-black text-[10px] px-2.5 py-0.5 rounded-full shadow-xs">BOBOT 25%</span>
                </div>
                
                <div className="p-5 space-y-4">
                  {/* Mimik & Gestur */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 leading-snug">
                      Mimik & Gestur * <span className="text-slate-400 font-normal">(Ekspresi wajah & bahasa tubuh)</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      required
                      placeholder="Input Nilai 1 - 100"
                      value={pMimik}
                      onChange={(e) => setPMimik(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 font-bold focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                      id="input-penampilan-mimik"
                    />
                  </div>

                  {/* Penguasaan Panggung & Koreografi */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 leading-snug">
                      Penguasaan Panggung * <span className="text-slate-400 font-normal">(Blocking, ketenangan, pakaian adat)</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      required
                      placeholder="Input Nilai 1 - 100"
                      value={pPenguasaan}
                      onChange={(e) => setPPenguasaan(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 font-bold focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                      id="input-penampilan-panggung"
                    />
                  </div>
                </div>
              </div>

              {/* Sub-average Indicator */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500 font-medium">
                <span>Rata-Rata Aspek Penampilan:</span>
                <span className="font-extrabold text-[#003366]">{avgPenampilan.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons Toolbar */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-wrap justify-between items-center gap-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleResetScores}
                className="flex items-center gap-1.5 px-4 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                id="btn-reset-scoring"
              >
                <RotateCcw className="w-4 h-4 text-slate-500" />
                Atur Ulang Form
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSelectedPeserta(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-xl text-xs transition-colors cursor-pointer"
                id="btn-cancel-scoring"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={() => handleSave(false)}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-[#003366] hover:bg-[#002244] text-[#D4AF37] border border-[#D4AF37] font-bold rounded-xl text-xs shadow-md cursor-pointer hover:scale-[1.02] transition-all"
                id="btn-save-scoring"
              >
                <Save className="w-4 h-4" />
                Simpan
              </button>
              <button
                type="button"
                onClick={handleSaveAndNext}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md cursor-pointer hover:scale-[1.02] transition-all"
                id="btn-save-next-scoring"
              >
                Simpan & Berikutnya
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
