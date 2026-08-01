import React, { useState } from 'react';
import { Search, UserCheck, Edit2, Trash2, ShieldAlert, X, PlusCircle } from 'lucide-react';
import { Juri } from '../lib/types';

interface JuriViewProps {
  juri: Juri[];
  onAddJuri: (j: Omit<Juri, 'id'>) => void;
  onEditJuri: (j: Juri) => void;
  onDeleteJuri: (id: string) => void;
  addToast: (type: 'success' | 'warning' | 'error' | 'info', message: string) => void;
  triggerAlert: (type: 'success' | 'warning' | 'error' | 'confirm', title: string, message: string, onConfirm: () => void) => void;
}

export const JuriView: React.FC<JuriViewProps> = ({
  juri,
  onAddJuri,
  onEditJuri,
  onDeleteJuri,
  addToast,
  triggerAlert
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [currentEditJuri, setCurrentEditJuri] = useState<Juri | null>(null);

  // Form states
  const [formNama, setFormNama] = useState('');
  const [formNip, setFormNip] = useState('');
  const [formInstansi, setFormInstansi] = useState('');
  const [formNoHp, setFormNoHp] = useState('');
  const [formUsername, setFormUsername] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formRole, setFormRole] = useState<'Juri' | 'Admin'>('Juri');

  // Filtered lists
  const filteredJuri = juri.filter(j => {
    const q = searchQuery.toLowerCase();
    return (
      j.nama.toLowerCase().includes(q) ||
      j.instansi.toLowerCase().includes(q) ||
      j.username.toLowerCase().includes(q)
    );
  });

  const resetForm = () => {
    setFormNama('');
    setFormNip('');
    setFormInstansi('');
    setFormNoHp('');
    setFormUsername('');
    setFormPassword('');
    setFormRole('Juri');
  };

  const openEditModal = (j: Juri) => {
    setCurrentEditJuri(j);
    setFormNama(j.nama);
    setFormNip(j.nip);
    setFormInstansi(j.instansi);
    setFormNoHp(j.noHp);
    setFormUsername(j.username);
    setFormPassword(j.password);
    setFormRole(j.role);
    setIsEditOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNama || !formInstansi || !formUsername || !formPassword) {
      addToast('warning', 'Semua formulir bertanda bintang (*) wajib diisi.');
      return;
    }

    // Check duplicate username
    if (juri.some(j => j.username.toLowerCase() === formUsername.toLowerCase().trim())) {
      addToast('warning', `Username "${formUsername}" sudah digunakan oleh juri lain.`);
      return;
    }

    onAddJuri({
      nama: formNama.trim(),
      nip: formNip.trim(),
      instansi: formInstansi.trim(),
      noHp: formNoHp.trim(),
      username: formUsername.toLowerCase().trim(),
      password: formPassword,
      role: formRole
    });

    setIsAddOpen(false);
    resetForm();
    addToast('success', 'Akun Juri berhasil ditambahkan!');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEditJuri) return;
    if (!formNama || !formInstansi || !formUsername || !formPassword) {
      addToast('warning', 'Semua formulir bertanda bintang (*) wajib diisi.');
      return;
    }

    // Check duplicate username excluding self
    if (juri.some(j => j.username.toLowerCase() === formUsername.toLowerCase().trim() && j.id !== currentEditJuri.id)) {
      addToast('warning', `Username "${formUsername}" sudah digunakan oleh juri lain.`);
      return;
    }

    onEditJuri({
      id: currentEditJuri.id,
      nama: formNama.trim(),
      nip: formNip.trim(),
      instansi: formInstansi.trim(),
      noHp: formNoHp.trim(),
      username: formUsername.toLowerCase().trim(),
      password: formPassword,
      role: formRole
    });

    setIsEditOpen(false);
    setCurrentEditJuri(null);
    resetForm();
    addToast('success', 'Data juri berhasil diperbarui!');
  };

  const handleDeleteClick = (id: string, name: string) => {
    if (id === 'admin') {
      addToast('error', 'Akun Administrator utama tidak boleh dihapus.');
      return;
    }
    triggerAlert(
      'confirm',
      'Hapus Juri?',
      `Apakah Anda yakin ingin menghapus juri "${name}"? Seluruh data penilaian yang diisi oleh juri ini akan tetap disimpan namun tidak lagi terafiliasi dengan juri aktif.`,
      () => {
        onDeleteJuri(id);
        addToast('success', 'Akun juri berhasil dihapus.');
      }
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fadeIn" id="juri-panel-container">
      {/* Header bar */}
      <div className="p-6 bg-gradient-to-r from-[#003366] to-[#002244] text-white flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-2 border-[#D4AF37]">
        <div>
          <h2 className="text-xl font-serif font-black text-[#D4AF37] flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-[#D4AF37]" />
            Data Juri & Penilai
          </h2>
          <p className="text-slate-300 text-xs mt-1">Kelola data dewan juri, hak akses login, dan instansi asal penilai.</p>
        </div>
        <button
          onClick={() => { resetForm(); setIsAddOpen(true); }}
          className="flex items-center gap-1.5 px-4 py-2 bg-[#D4AF37] hover:bg-[#C29D30] text-[#003366] rounded-xl text-sm font-black transition-all shadow-md cursor-pointer self-start md:self-auto"
          id="btn-open-add-juri"
        >
          <PlusCircle className="w-4.5 h-4.5" />
          Tambah Juri Baru
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-4 bg-slate-50 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Cari juri, instansi, username..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 py-2 w-full bg-white border border-slate-300 rounded-xl text-sm placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#003366] focus:border-[#003366] transition-all text-slate-700"
            id="search-juri-input"
          />
        </div>
        <div className="text-xs text-slate-500 font-medium">
          Total: <span className="font-bold text-[#003366]">{filteredJuri.length}</span> juri terdaftar
        </div>
      </div>

      {/* Table listing */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse" id="juri-data-table">
          <thead>
            <tr className="bg-slate-100 text-slate-700 text-xs font-bold uppercase tracking-wider border-b border-slate-200">
              <th className="py-4 px-6">Nama Juri</th>
              <th className="py-4 px-6">NIP</th>
              <th className="py-4 px-6">Asal Instansi</th>
              <th className="py-4 px-6">No. HP</th>
              <th className="py-4 px-6">Username</th>
              <th className="py-4 px-6">Kata Sandi</th>
              <th className="py-4 px-6 text-center w-28">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredJuri.map((j) => (
              <tr key={j.id} className="hover:bg-slate-50/50 transition-colors" id={`row-juri-${j.id}`}>
                <td className="py-3 px-6">
                  <div className="font-semibold text-slate-800 flex items-center gap-2">
                    {j.nama}
                    {j.role === 'Admin' && (
                      <span className="bg-amber-100 text-amber-800 border border-amber-200 text-[10px] px-1.5 py-0.5 rounded-sm font-bold uppercase">
                        Admin
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-3 px-6 text-slate-500">{j.nip || '-'}</td>
                <td className="py-3 px-6 text-slate-600 font-medium">{j.instansi}</td>
                <td className="py-3 px-6 text-slate-600">{j.noHp || '-'}</td>
                <td className="py-3 px-6 font-mono text-xs text-[#003366] bg-[#003366]/5">{j.username}</td>
                <td className="py-3 px-6 font-mono text-xs text-slate-400">••••••••</td>
                <td className="py-3 px-6 text-center">
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      onClick={() => openEditModal(j)}
                      className="p-1.5 text-[#003366] hover:bg-[#003366]/5 rounded-lg transition-colors cursor-pointer"
                      title="Edit Juri"
                      id={`btn-edit-juri-${j.id}`}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    {j.id !== 'admin' && (
                      <button
                        onClick={() => handleDeleteClick(j.id, j.nama)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus Juri"
                        id={`btn-delete-juri-${j.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal: Tambah Juri */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto" id="modal-add-juri">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border-2 border-[#D4AF37] animate-zoomIn">
            <div className="p-5 bg-[#003366] text-white flex justify-between items-center border-b border-[#D4AF37]">
              <h3 className="text-lg font-serif font-bold text-[#D4AF37]">Tambah Juri Baru</h3>
              <button onClick={() => setIsAddOpen(false)} className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap Juri *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: drs. h. cecep hermawan, m.pd."
                  value={formNama}
                  onChange={(e) => setFormNama(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                  id="add-juri-nama"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">NIP (Opsional)</label>
                  <input
                    type="text"
                    placeholder="Masukkan NIP Juri"
                    value={formNip}
                    onChange={(e) => setFormNip(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="add-juri-nip"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Asal Instansi *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: ISBI Bandung"
                    value={formInstansi}
                    onChange={(e) => setFormInstansi(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="add-juri-instansi"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nomor HP</label>
                  <input
                    type="text"
                    placeholder="Contoh: 08123456789"
                    value={formNoHp}
                    onChange={(e) => setFormNoHp(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="add-juri-phone"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Peran Akses *</label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as 'Juri' | 'Admin')}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="add-juri-role"
                  >
                    <option value="Juri">Juri Penilai</option>
                    <option value="Admin">Panitia (Admin)</option>
                  </select>
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-[11px] text-amber-900 leading-relaxed font-medium">
                  Kredensial di bawah digunakan juri untuk login ke aplikasi. Pastikan password kuat namun mudah diingat.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Username Login *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: tatang"
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="add-juri-username"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kata Sandi (Password) *</label>
                  <input
                    type="password"
                    required
                    placeholder="Kata Sandi"
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="add-juri-password"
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
                  id="btn-save-juri"
                >
                  Simpan Juri
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Juri */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto" id="modal-edit-juri">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full overflow-hidden border-2 border-[#D4AF37] animate-zoomIn">
            <div className="p-5 bg-[#003366] text-white flex justify-between items-center border-b border-[#D4AF37]">
              <h3 className="text-lg font-serif font-bold text-[#D4AF37]">Edit Data Juri</h3>
              <button onClick={() => { setIsEditOpen(false); setCurrentEditJuri(null); }} className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Lengkap Juri *</label>
                <input
                  type="text"
                  required
                  value={formNama}
                  onChange={(e) => setFormNama(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                  id="edit-juri-nama"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">NIP (Opsional)</label>
                  <input
                    type="text"
                    value={formNip}
                    onChange={(e) => setFormNip(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="edit-juri-nip"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Asal Instansi *</label>
                  <input
                    type="text"
                    required
                    value={formInstansi}
                    onChange={(e) => setFormInstansi(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="edit-juri-instansi"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Nomor HP</label>
                  <input
                    type="text"
                    value={formNoHp}
                    onChange={(e) => setFormNoHp(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="edit-juri-phone"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Peran Akses *</label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as 'Juri' | 'Admin')}
                    disabled={currentEditJuri?.id === 'admin'}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366] disabled:bg-slate-100 disabled:text-slate-400"
                    id="edit-juri-role"
                  >
                    <option value="Juri">Juri Penilai</option>
                    <option value="Admin">Panitia (Admin)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Username Login *</label>
                  <input
                    type="text"
                    required
                    disabled={currentEditJuri?.id === 'admin'}
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366] disabled:bg-slate-100 disabled:text-slate-400"
                    id="edit-juri-username"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kata Sandi (Password) *</label>
                  <input
                    type="password"
                    required
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                    id="edit-juri-password"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setIsEditOpen(false); setCurrentEditJuri(null); }}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 bg-white hover:bg-slate-50 text-sm font-medium cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#003366] hover:bg-[#002244] text-[#D4AF37] border border-[#D4AF37] font-bold rounded-xl text-sm shadow-md cursor-pointer"
                  id="btn-update-juri"
                >
                  Perbarui Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
