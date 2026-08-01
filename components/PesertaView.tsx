import React, { useState } from 'react';
import { Search, UserPlus, Edit2, Trash2, FileSpreadsheet, Download, Upload, X, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { Peserta } from '../lib/types';

interface PesertaViewProps {
  peserta: Peserta[];
  onAddPeserta: (p: Omit<Peserta, 'id'>) => void;
  onEditPeserta: (p: Peserta) => void;
  onDeletePeserta: (id: string) => void;
  onBulkImport: (list: Omit<Peserta, 'id'>[]) => void;
  addToast: (type: 'success' | 'warning' | 'error' | 'info', message: string) => void;
  triggerAlert: (type: 'success' | 'warning' | 'error' | 'confirm', title: string, message: string, onConfirm: () => void) => void;
}

export const PesertaView: React.FC<PesertaViewProps> = ({
  peserta,
  onAddPeserta,
  onEditPeserta,
  onDeletePeserta,
  onBulkImport,
  addToast,
  triggerAlert
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modal control states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  
  // Active editing state
  const [currentEditPeserta, setCurrentEditPeserta] = useState<Peserta | null>(null);

  // Form states
  const [formNomor, setFormNomor] = useState('');
  const [formNama, setFormNama] = useState('');
  const [formJenisKelamin, setFormJenisKelamin] = useState<'L' | 'P'>('L');
  const [formSekolah, setFormSekolah] = useState('');
  const [formKecamatan, setFormKecamatan] = useState('Sukasari');
  const [formCabangLomba, setFormCabangLomba] = useState('Nembang');
  const [formNamaPendamping, setFormNamaPendamping] = useState('');

  // Excel paste area
  const [importPasteArea, setImportPasteArea] = useState('');

  // 1. Filtered data
  const filteredPeserta = peserta.filter(p => {
    const q = searchQuery.toLowerCase();
    return (
      p.nama.toLowerCase().includes(q) ||
      p.sekolah.toLowerCase().includes(q) ||
      p.nomor.includes(q) ||
      p.kecamatan.toLowerCase().includes(q)
    );
  }).sort((a, b) => parseInt(a.nomor) - parseInt(b.nomor));

  // Pagination logic
  const totalPages = Math.ceil(filteredPeserta.length / itemsPerPage) || 1;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredPeserta.slice(indexOfFirstItem, indexOfLastItem);

  const resetForm = () => {
    setFormNomor('');
    setFormNama('');
    setFormJenisKelamin('L');
    setFormSekolah('');
    setFormKecamatan('Sukasari');
    setFormCabangLomba('Nembang');
    setFormNamaPendamping('');
  };

  const openEditModal = (p: Peserta) => {
    setCurrentEditPeserta(p);
    setFormNomor(p.nomor);
    setFormNama(p.nama);
    setFormJenisKelamin(p.jenisKelamin);
    setFormSekolah(p.sekolah);
    setFormKecamatan(p.kecamatan);
    setFormCabangLomba(p.cabangLomba);
    setFormNamaPendamping(p.namaPendamping);
    setIsEditOpen(true);
  };

  // Handles adding single participant
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNomor || !formNama || !formSekolah || !formKecamatan || !formNamaPendamping) {
      addToast('warning', 'Semua formulir wajib diisi.');
      return;
    }

    // Check duplicate participant number
    if (peserta.some(p => p.nomor === formNomor)) {
      addToast('warning', `Nomor peserta ${formNomor} sudah digunakan.`);
      return;
    }

    onAddPeserta({
      nomor: formNomor.trim(),
      nama: formNama.trim(),
      jenisKelamin: formJenisKelamin,
      sekolah: formSekolah.trim(),
      kecamatan: formKecamatan.trim(),
      cabangLomba: formCabangLomba.trim(),
      namaPendamping: formNamaPendamping.trim()
    });

    setIsAddOpen(false);
    resetForm();
    addToast('success', 'Data peserta berhasil ditambahkan!');
  };

  // Handles editing single participant
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEditPeserta) return;
    if (!formNomor || !formNama || !formSekolah || !formKecamatan || !formNamaPendamping) {
      addToast('warning', 'Semua formulir wajib diisi.');
      return;
    }

    // Check duplicate participant number excluding current editing participant
    if (peserta.some(p => p.nomor === formNomor && p.id !== currentEditPeserta.id)) {
      addToast('warning', `Nomor peserta ${formNomor} sudah digunakan.`);
      return;
    }

    onEditPeserta({
      id: currentEditPeserta.id,
      nomor: formNomor.trim(),
      nama: formNama.trim(),
      jenisKelamin: formJenisKelamin,
      sekolah: formSekolah.trim(),
      kecamatan: formKecamatan.trim(),
      cabangLomba: formCabangLomba.trim(),
      namaPendamping: formNamaPendamping.trim()
    });

    setIsEditOpen(false);
    setCurrentEditPeserta(null);
    resetForm();
    addToast('success', 'Data peserta berhasil diperbarui!');
  };

  // Confirm delete participant
  const handleDeleteClick = (id: string, name: string) => {
    triggerAlert(
      'confirm',
      'Hapus Peserta?',
      `Apakah Anda yakin ingin menghapus data peserta "${name}"? Seluruh riwayat nilai peserta ini juga akan ikut dihapus.`,
      () => {
        onDeletePeserta(id);
        addToast('success', 'Data peserta berhasil dihapus!');
      }
    );
  };

  // Import from copy-paste Excel
  const handleImportExcel = () => {
    if (!importPasteArea.trim()) {
      addToast('warning', 'Silakan tempel data dari Excel terlebih dahulu.');
      return;
    }

    try {
      const rows = importPasteArea.split('\n').map(row => row.split('\t'));
      // Filter out empty rows
      const validRows = rows.filter(r => r.length >= 5 && r[0].trim() !== '');

      if (validRows.length === 0) {
        addToast('error', 'Format data tidak sesuai atau tidak lengkap.');
        return;
      }

      // Detect header row and skip if necessary
      let startIndex = 0;
      if (validRows[0][0].toLowerCase().includes('no') || validRows[0][1].toLowerCase().includes('nama')) {
        startIndex = 1;
      }

      const importedList: Omit<Peserta, 'id'>[] = [];
      let skippedCount = 0;

      for (let i = startIndex; i < validRows.length; i++) {
        const r = validRows[i];
        const nomor = r[0]?.trim();
        const nama = r[1]?.trim();
        const jk = (r[2]?.trim().toUpperCase() === 'P' || r[2]?.trim().toLowerCase().includes('perempuan')) ? 'P' : 'L';
        const sekolah = r[3]?.trim();
        const kecamatan = r[4]?.trim() || 'Sukasari';
        const cabang = r[5]?.trim() || 'Nembang';
        const pendamping = r[6]?.trim() || '-';

        if (nomor && nama && sekolah) {
          // Prevent importing duplicate numbers already in current dataset
          if (peserta.some(p => p.nomor === nomor) || importedList.some(p => p.nomor === nomor)) {
            skippedCount++;
            continue;
          }

          importedList.push({
            nomor,
            nama,
            jenisKelamin: jk,
            sekolah,
            kecamatan,
            cabangLomba: cabang,
            namaPendamping: pendamping
          });
        }
      }

      if (importedList.length === 0) {
        addToast('warning', 'Semua data yang dimasukkan sudah ada atau tidak valid.');
        return;
      }

      onBulkImport(importedList);
      setIsImportOpen(false);
      setImportPasteArea('');
      addToast('success', `Berhasil mengimpor ${importedList.length} peserta!${skippedCount > 0 ? ` (${skippedCount} dilewati karena duplikat nomor)` : ''}`);
    } catch (err) {
      console.error(err);
      addToast('error', 'Gagal memproses data. Pastikan format tabel sesuai.');
    }
  };

  // Export to Excel-ready CSV
  const handleExportCSV = () => {
    if (peserta.length === 0) {
      addToast('warning', 'Tidak ada data peserta untuk diekspor.');
      return;
    }

    const headers = ['Nomor', 'Nama', 'Jenis Kelamin', 'Sekolah', 'Kecamatan', 'Cabang Lomba', 'Nama Pendamping'];
    const rows = peserta.map(p => [
      p.nomor,
      p.nama,
      p.jenisKelamin,
      p.sekolah,
      p.kecamatan,
      p.cabangLomba,
      p.namaPendamping
    ]);

    // Format with commas and quotes
    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" // Add UTF-8 BOM for Excel support
      + [headers.join(','), ...rows.map(r => r.map(val => `"${val.replace(/"/g, '""')}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Data_Peserta_FTBI_Nembang_2026.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('success', 'File Excel (CSV) berhasil diunduh!');
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fadeIn" id="participants-panel-container">
      {/* Header bar */}
      <div className="p-6 bg-gradient-to-r from-[#003366] to-[#002244] text-white flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-[#D4AF37]">
        <div>
          <h2 className="text-xl font-serif font-black text-[#D4AF37] flex items-center gap-2">
            <FileSpreadsheet className="w-6 h-6 text-[#D4AF37]" />
            Data Peserta Lomba Nembang
          </h2>
          <p className="text-slate-300 text-xs mt-1">Kelola data seluruh peserta Sekolah Dasar tingkat Kecamatan secara terorganisir.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setIsImportOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-white/10 hover:bg-white/15 border border-white/20 rounded-xl text-sm font-semibold transition-all cursor-pointer"
            id="btn-open-import"
          >
            <Upload className="w-4 h-4" />
            Impor Excel
          </button>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#D4AF37] hover:bg-[#C29D30] text-[#003366] rounded-xl text-sm font-black transition-all shadow-md cursor-pointer"
            id="btn-export-participants"
          >
            <Download className="w-4 h-4" />
            Ekspor Excel
          </button>
          <button
            onClick={() => { resetForm(); setIsAddOpen(true); }}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#003366] hover:bg-[#002244] text-white rounded-xl text-sm font-bold transition-all shadow-md border border-[#D4AF37]/30 cursor-pointer"
            id="btn-open-add-peserta"
          >
            <UserPlus className="w-4 h-4" />
            Tambah Peserta
          </button>
        </div>
      </div>

      {/* Control bar */}
      <div className="p-4 bg-slate-50 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Cari nama, sekolah, nomor peserta..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
            className="pl-9 pr-4 py-2 w-full bg-white border border-slate-300 rounded-xl text-sm placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#003366] focus:border-[#003366] transition-all text-slate-700"
            id="search-peserta-input"
          />
        </div>
        <div className="text-xs text-slate-500 font-medium">
          Total: <span className="font-bold text-[#003366]">{filteredPeserta.length}</span> peserta ditemukan
        </div>
      </div>

      {/* Table Area */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse" id="participants-data-table">
          <thead>
            <tr className="bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider border-b border-slate-200">
              <th className="py-4 px-6 text-center w-20">No Urut</th>
              <th className="py-4 px-6">Nama Lengkap</th>
              <th className="py-4 px-6 text-center w-24">L/P</th>
              <th className="py-4 px-6">Sekolah Asal</th>
              <th className="py-4 px-6">Kecamatan</th>
              <th className="py-4 px-6">Guru Pendamping</th>
              <th className="py-4 px-6 text-center w-28">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {currentItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-16 text-slate-400">
                  <div className="max-w-xs mx-auto">
                    <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="font-semibold text-slate-700">Tidak ada data peserta</p>
                    <p className="text-xs text-slate-400 mt-1">Coba sesuaikan kata kunci pencarian Anda atau tambahkan peserta baru.</p>
                  </div>
                </td>
              </tr>
            ) : (
              currentItems.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/50 transition-colors" id={`row-peserta-${p.id}`}>
                  <td className="py-3 px-6 text-center font-bold text-[#003366]">
                    <span className="bg-[#003366]/5 border border-[#003366]/10 text-[#003366] px-2 py-0.5 rounded-lg text-xs">
                      {p.nomor}
                    </span>
                  </td>
                  <td className="py-3 px-6 font-semibold text-slate-800">{p.nama}</td>
                  <td className="py-3 px-6 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-lg text-xs font-bold ${
                      p.jenisKelamin === 'L' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
                    }`}>
                      {p.jenisKelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-slate-600">{p.sekolah}</td>
                  <td className="py-3 px-6 text-slate-500">{p.kecamatan}</td>
                  <td className="py-3 px-6 text-slate-600">{p.namaPendamping}</td>
                  <td className="py-3 px-6 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => openEditModal(p)}
                        className="p-1.5 text-[#003366] hover:bg-[#003366]/5 rounded-lg transition-colors cursor-pointer"
                        title="Edit Data"
                        id={`btn-edit-peserta-${p.id}`}
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(p.id, p.nama)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus Data"
                        id={`btn-delete-peserta-${p.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination control */}
      {totalPages > 1 && (
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between" id="pagination-controls-peserta">
          <span className="text-xs text-slate-500">
            Menampilkan <span className="font-semibold text-slate-700">{indexOfFirstItem + 1}</span> hingga <span className="font-semibold text-slate-700">{Math.min(indexOfLastItem, filteredPeserta.length)}</span> dari <span className="font-semibold text-slate-700">{filteredPeserta.length}</span> peserta
          </span>
          <div className="flex gap-1.5">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
              id="btn-prev-page-peserta"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center px-3 text-xs font-bold text-slate-700 bg-white border border-slate-300 rounded-lg">
              Halaman {currentPage} dari {totalPages}
            </div>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
              id="btn-next-page-peserta"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modal: Tambah Peserta */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto" id="modal-add-peserta">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border-2 border-[#D4AF37] animate-zoomIn">
            <div className="p-5 bg-[#003366] text-white flex justify-between items-center border-b border-[#D4AF37]">
              <h3 className="text-lg font-serif font-bold text-[#D4AF37]">Tambah Peserta Baru</h3>
              <button onClick={() => setIsAddOpen(false)} className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nomor Peserta *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: 01"
                    value={formNomor}
                    onChange={(e) => setFormNomor(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="add-nomor-input"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap Peserta *</label>
                  <input
                    type="text"
                    required
                    placeholder="Nama Lengkap"
                    value={formNama}
                    onChange={(e) => setFormNama(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="add-nama-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Kelamin *</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      checked={formJenisKelamin === 'L'}
                      onChange={() => setFormJenisKelamin('L')}
                      className="text-[#003366] focus:ring-[#003366]"
                    />
                    Laki-laki
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="gender"
                      checked={formJenisKelamin === 'P'}
                      onChange={() => setFormJenisKelamin('P')}
                      className="text-[#003366] focus:ring-[#003366]"
                    />
                    Perempuan
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Sekolah Asal *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: SDN Sukasari I"
                    value={formSekolah}
                    onChange={(e) => setFormSekolah(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="add-sekolah-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kecamatan *</label>
                  <input
                    type="text"
                    required
                    placeholder="Kecamatan"
                    value={formKecamatan}
                    onChange={(e) => setFormKecamatan(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="add-kecamatan-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Cabang Lomba</label>
                  <input
                    type="text"
                    disabled
                    value={formCabangLomba}
                    className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-sm text-slate-500"
                    id="add-cabang-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Guru Pendamping *</label>
                  <input
                    type="text"
                    required
                    placeholder="Nama Guru Pendamping"
                    value={formNamaPendamping}
                    onChange={(e) => setFormNamaPendamping(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="add-pendamping-input"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 bg-white hover:bg-slate-50 text-sm font-medium cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#003366] hover:bg-[#002244] text-[#D4AF37] border border-[#D4AF37] font-bold rounded-xl text-sm shadow-md cursor-pointer"
                  id="btn-save-new-peserta"
                >
                  Simpan Peserta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Peserta */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto" id="modal-edit-peserta">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border-2 border-[#D4AF37] animate-zoomIn">
            <div className="p-5 bg-[#003366] text-white flex justify-between items-center border-b border-[#D4AF37]">
              <h3 className="text-lg font-serif font-bold text-[#D4AF37]">Edit Data Peserta</h3>
              <button onClick={() => { setIsEditOpen(false); setCurrentEditPeserta(null); }} className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nomor Peserta *</label>
                  <input
                    type="text"
                    required
                    value={formNomor}
                    onChange={(e) => setFormNomor(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="edit-nomor-input"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap Peserta *</label>
                  <input
                    type="text"
                    required
                    value={formNama}
                    onChange={(e) => setFormNama(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="edit-nama-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Kelamin *</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="edit-gender"
                      checked={formJenisKelamin === 'L'}
                      onChange={() => setFormJenisKelamin('L')}
                      className="text-[#003366] focus:ring-[#003366]"
                    />
                    Laki-laki
                  </label>
                  <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="edit-gender"
                      checked={formJenisKelamin === 'P'}
                      onChange={() => setFormJenisKelamin('P')}
                      className="text-[#003366] focus:ring-[#003366]"
                    />
                    Perempuan
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Sekolah Asal *</label>
                  <input
                    type="text"
                    required
                    value={formSekolah}
                    onChange={(e) => setFormSekolah(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="edit-sekolah-input"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kecamatan *</label>
                  <input
                    type="text"
                    required
                    value={formKecamatan}
                    onChange={(e) => setFormKecamatan(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="edit-kecamatan-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Cabang Lomba</label>
                  <input
                    type="text"
                    disabled
                    value={formCabangLomba}
                    className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-sm text-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Guru Pendamping *</label>
                  <input
                    type="text"
                    required
                    value={formNamaPendamping}
                    onChange={(e) => setFormNamaPendamping(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="edit-pendamping-input"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setIsEditOpen(false); setCurrentEditPeserta(null); }}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 bg-white hover:bg-slate-50 text-sm font-medium cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#003366] hover:bg-[#002244] text-[#D4AF37] border border-[#D4AF37] font-bold rounded-xl text-sm shadow-md cursor-pointer"
                  id="btn-update-peserta"
                >
                  Perbarui Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Impor Excel */}
      {isImportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto" id="modal-import-peserta">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full overflow-hidden border-2 border-[#D4AF37] animate-zoomIn">
            <div className="p-5 bg-[#003366] text-white flex justify-between items-center border-b border-[#D4AF37]">
              <h3 className="text-lg font-serif font-bold text-[#D4AF37]">Impor Peserta dari Excel</h3>
              <button onClick={() => setIsImportOpen(false)} className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-[#003366]/5 border border-[#003366]/10 p-4 rounded-xl text-[#003366] text-xs flex gap-3">
                <AlertCircle className="w-5 h-5 shrink-0 text-blue-700 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold">Cara Impor Data dari Excel / Spreadsheet:</p>
                  <ol className="list-decimal pl-4 space-y-1 mt-1 text-slate-600">
                    <li>Siapkan tabel di Excel dengan kolom urutan: <strong>Nomor | Nama | JK (L/P) | Sekolah | Kecamatan | Cabang Lomba | Pendamping</strong></li>
                    <li>Blok data tersebut dan tekan <strong>Ctrl + C</strong> (Copy).</li>
                    <li>Klik pada kotak teks di bawah, lalu tekan <strong>Ctrl + V</strong> (Paste).</li>
                    <li>Klik tombol <strong>Impor Data</strong>.</li>
                  </ol>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tempel (Paste) Data Tabel Excel di Sini:</label>
                <textarea
                  rows={8}
                  placeholder="07&#9;Ahmad Ramdani&#9;L&#9;SDN Sukasari II&#9;Sukasari&#9;Nembang&#9;Rahmat S., S.Pd.&#10;08&#9;Siti Maemunah&#9;P&#9;SDN Sukasari III&#9;Sukasari&#9;Nembang&#9;Elis M., S.Pd."
                  value={importPasteArea}
                  onChange={(e) => setImportPasteArea(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366] placeholder-slate-400"
                  id="import-paste-textarea"
                />
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsImportOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 bg-white hover:bg-slate-50 text-sm font-medium cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleImportExcel}
                  className="px-5 py-2.5 bg-[#003366] hover:bg-[#002244] text-[#D4AF37] border border-[#D4AF37] font-bold rounded-xl text-sm shadow-md cursor-pointer"
                  id="btn-execute-import"
                >
                  Impor Data
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
