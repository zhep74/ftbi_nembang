'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  UserCheck, 
  ClipboardList, 
  BarChart2, 
  Medal, 
  Printer, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  KeyRound, 
  User, 
  FileJson,
  Database,
  CloudLightning,
  Download,
  Upload
} from 'lucide-react';
import { Peserta, Juri, Penilaian, Pengaturan, Session } from '../lib/types';
import { 
  defaultPengaturan, 
  defaultJuri, 
  defaultPeserta, 
  defaultPenilaian 
} from '../lib/default-data';
import { BatikCloud, BatikBorder } from '../components/BatikOrnament';
import { ToastNotification, Toast } from '../components/ToastNotification';
import { SweetAlertModal, AlertConfig } from '../components/SweetAlertModal';

// View Imports
import { DasborView } from '../components/DasborView';
import { PesertaView } from '../components/PesertaView';
import { JuriView } from '../components/JuriView';
import { PenilaianView } from '../components/PenilaianView';
import { RekapView } from '../components/RekapView';
import { PeringkatView } from '../components/PeringkatView';
import { CetakView } from '../components/CetakView';
import { PengaturanView } from '../components/PengaturanView';

export default function Home() {
  // -------------------------------------------------------------
  // CORE APP STATES
  // -------------------------------------------------------------
  const [session, setSession] = useState<Session>({ user: null, loginTime: null });
  const [currentTab, setCurrentTab] = useState<string>('dasbor');
  const [peserta, setPeserta] = useState<Peserta[]>(defaultPeserta);
  const [juri, setJuri] = useState<Juri[]>(defaultJuri);
  const [penilaian, setPenilaian] = useState<Penilaian[]>(defaultPenilaian);
  const [pengaturan, setPengaturan] = useState<Pengaturan>(defaultPengaturan);

  // UI state managers
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isBackupRestoreOpen, setIsBackupRestoreOpen] = useState(false);
  const [backupPasteArea, setBackupPasteArea] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Toast notice manager
  const [toasts, setToasts] = useState<Toast[]>([]);
  const addToast = (type: 'success' | 'warning' | 'error' | 'info', message: string) => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, type, message }]);
  };
  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // SweetAlert custom popup manager
  const [alertConfig, setAlertConfig] = useState<AlertConfig>({
    isOpen: false,
    type: 'success',
    title: '',
    message: '',
    onConfirm: () => {}
  });

  const triggerAlert = (
    type: 'success' | 'warning' | 'error' | 'confirm',
    title: string,
    message: string,
    onConfirm: () => void,
    onCancel?: () => void
  ) => {
    setAlertConfig({
      isOpen: true,
      type,
      title,
      message,
      onConfirm,
      onCancel,
      confirmText: type === 'confirm' ? 'Ya, Lanjutkan' : 'OK',
      cancelText: 'Batal'
    });
  };

  // Form Login state
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginRole, setLoginRole] = useState<'Admin' | 'Juri'>('Juri');

  // Idle session tracking references
  const lastActivityTimestamp = useRef<number>(0);

  // -------------------------------------------------------------
  // LOCAL STORAGE HYDRATION & PERSISTENCE
  // -------------------------------------------------------------
  useEffect(() => {
    lastActivityTimestamp.current = Date.now();
    
    // Load state on mount asynchronously to prevent synchronous setState cascading render warning
    setTimeout(() => {
      setIsMounted(true);
      
      const localSession = localStorage.getItem('ftbi_session');
      const localPeserta = localStorage.getItem('ftbi_peserta');
      const localJuri = localStorage.getItem('ftbi_juri');
      const localPenilaian = localStorage.getItem('ftbi_penilaian');
      const localPengaturan = localStorage.getItem('ftbi_pengaturan');

      if (localSession) {
        try {
          const parsed = JSON.parse(localSession);
          setSession(parsed);
        } catch (e) { console.error("Session parse error", e); }
      }
      if (localPeserta) {
        try { setPeserta(JSON.parse(localPeserta)); } catch (e) {}
      }
      if (localJuri) {
        try { setJuri(JSON.parse(localJuri)); } catch (e) {}
      }
      if (localPenilaian) {
        try { setPenilaian(JSON.parse(localPenilaian)); } catch (e) {}
      }
      if (localPengaturan) {
        try { setPengaturan(JSON.parse(localPengaturan)); } catch (e) {}
      }
    }, 0);
  }, []);

  // Write triggers on state change
  useEffect(() => {
    if (!isMounted) return;
    localStorage.setItem('ftbi_peserta', JSON.stringify(peserta));
  }, [peserta, isMounted]);

  useEffect(() => {
    if (!isMounted) return;
    localStorage.setItem('ftbi_juri', JSON.stringify(juri));
  }, [juri, isMounted]);

  useEffect(() => {
    if (!isMounted) return;
    localStorage.setItem('ftbi_penilaian', JSON.stringify(penilaian));
  }, [penilaian, isMounted]);

  useEffect(() => {
    if (!isMounted) return;
    localStorage.setItem('ftbi_pengaturan', JSON.stringify(pengaturan));
  }, [pengaturan, isMounted]);

  useEffect(() => {
    if (!isMounted) return;
    localStorage.setItem('ftbi_session', JSON.stringify(session));
  }, [session, isMounted]);

  // -------------------------------------------------------------
  // SECURITY MONITOR: 30 MINUTE AUTO-LOGOUT DIALER
  // -------------------------------------------------------------
  useEffect(() => {
    if (!session.user) return;

    // Reset activity timer upon detecting any standard user actions
    const recordInteraction = () => {
      lastActivityTimestamp.current = Date.now();
    };

    window.addEventListener('mousemove', recordInteraction);
    window.addEventListener('keydown', recordInteraction);
    window.addEventListener('click', recordInteraction);
    window.addEventListener('scroll', recordInteraction);

    // Periodic liveness check every 10 seconds
    const interval = setInterval(() => {
      const inactiveDuration = Date.now() - lastActivityTimestamp.current;
      const MAX_INACTIVE_MS = 30 * 60 * 1000; // 30 minutes

      if (inactiveDuration >= MAX_INACTIVE_MS) {
        // Logging out automatically due to idle time
        setSession({ user: null, loginTime: null });
        setLoginUsername('');
        setLoginPassword('');
        setCurrentTab('dasbor');
        
        triggerAlert(
          'warning',
          'Sesi Berakhir',
          'Sesi login Anda telah otomatis dinonaktifkan demi keamanan karena tidak aktif selama lebih dari 30 menit. Silakan masuk kembali.',
          () => {}
        );
      }
    }, 10000);

    return () => {
      window.removeEventListener('mousemove', recordInteraction);
      window.removeEventListener('keydown', recordInteraction);
      window.removeEventListener('click', recordInteraction);
      window.removeEventListener('scroll', recordInteraction);
      clearInterval(interval);
    };
  }, [session]);

  // -------------------------------------------------------------
  // AUTH LOGIN & LOGOUT OPERATIONS
  // -------------------------------------------------------------
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername || !loginPassword) {
      addToast('warning', 'Silakan masukkan username dan kata sandi Anda.');
      return;
    }

    // Attempt credentials resolve
    const match = juri.find(
      (j) => j.username.toLowerCase() === loginUsername.toLowerCase().trim()
    );

    if (!match || match.password !== loginPassword) {
      addToast('error', 'Kombinasi nama pengguna (username) atau kata sandi Anda salah.');
      return;
    }

    if (match.role !== loginRole) {
      addToast('warning', `Peran yang dipilih tidak sesuai dengan akun Anda.`);
      return;
    }

    setSession({
      user: {
        id: match.id,
        nama: match.nama,
        username: match.username,
        role: match.role
      },
      loginTime: Date.now()
    });

    lastActivityTimestamp.current = Date.now();
    addToast('success', `Akses berhasil diberikan! Selamat datang kembali, ${match.nama}.`);
  };

  const handleLogoutClick = () => {
    triggerAlert(
      'confirm',
      'Keluar Aplikasi?',
      'Apakah Anda yakin ingin mengakhiri sesi login Anda saat ini?',
      () => {
        setSession({ user: null, loginTime: null });
        setLoginUsername('');
        setLoginPassword('');
        setCurrentTab('dasbor');
        addToast('success', 'Anda berhasil keluar dari sistem.');
      }
    );
  };

  // -------------------------------------------------------------
  // STATE MUTATORS
  // -------------------------------------------------------------
  const handleAddPeserta = (newP: Omit<Peserta, 'id'>) => {
    const freshId = `p_${Date.now()}`;
    setPeserta((prev) => [...prev, { id: freshId, ...newP }]);
  };

  const handleEditPeserta = (editedP: Peserta) => {
    setPeserta((prev) => prev.map((p) => (p.id === editedP.id ? editedP : p)));
    // Sync nested scoring values if participant number changes
    setPenilaian((prev) => 
      prev.map((n) => {
        if (n.pesertaId === editedP.id) {
          return { ...n, updatedAt: new Date().toISOString() };
        }
        return n;
      })
    );
  };

  const handleDeletePeserta = (targetId: string) => {
    setPeserta((prev) => prev.filter((p) => p.id !== targetId));
    // Purge assessments corresponding to deleted participant
    setPenilaian((prev) => prev.filter((n) => n.pesertaId !== targetId));
  };

  const handleBulkImportPeserta = (importedList: Omit<Peserta, 'id'>[]) => {
    setPeserta((prev) => {
      const merged = [...prev];
      importedList.forEach((newP) => {
        const freshId = `p_bulk_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
        merged.push({ id: freshId, ...newP });
      });
      return merged;
    });
  };

  const handleAddJuri = (newJ: Omit<Juri, 'id'>) => {
    const freshId = `juri_${Date.now()}`;
    setJuri((prev) => [...prev, { id: freshId, ...newJ }]);
  };

  const handleEditJuri = (editedJ: Juri) => {
    setJuri((prev) => prev.map((j) => (j.id === editedJ.id ? editedJ : j)));
  };

  const handleDeleteJuri = (targetId: string) => {
    setJuri((prev) => prev.filter((j) => j.id !== targetId));
  };

  const handleSavePenilaian = (scores: Penilaian) => {
    setPenilaian((prev) => {
      const idx = prev.findIndex((n) => n.id === scores.id);
      if (idx !== -1) {
        const cloned = [...prev];
        cloned[idx] = scores;
        return cloned;
      }
      return [...prev, scores];
    });
  };

  const handleResetPenilaian = () => {
    setPenilaian([]);
  };

  const handleSavePengaturan = (newConfig: Pengaturan) => {
    setPengaturan(newConfig);
  };

  // -------------------------------------------------------------
  // FULL CLOUD DATABASE SYNC ENGINE (GOOGLE SHEETS)
  // -------------------------------------------------------------
  const handleSyncGoogleSheets = async (action: 'fetch' | 'push') => {
    if (!pengaturan.googleSheetsUrl) {
      addToast('warning', 'Google Sheets Web App URL belum diisi di Pengaturan.');
      return;
    }

    setIsSyncing(true);
    addToast('info', action === 'fetch' ? 'Mengunduh database dari cloud...' : 'Mengirim backup database ke cloud...');

    try {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: pengaturan.googleSheetsUrl,
          action,
          data: {
            peserta,
            juri,
            penilaian,
            pengaturan
          }
        })
      });

      const result = await res.json();

      if (result.success) {
        if (action === 'fetch' && result.data) {
          const cloudData = result.data;
          if (cloudData.peserta && cloudData.peserta.length > 0) setPeserta(cloudData.peserta);
          if (cloudData.juri && cloudData.juri.length > 0) setJuri(cloudData.juri);
          if (cloudData.penilaian && cloudData.penilaian.length > 0) setPenilaian(cloudData.penilaian);
          if (cloudData.pengaturan && Object.keys(cloudData.pengaturan).length > 0) {
            setPengaturan({
              ...defaultPengaturan,
              ...cloudData.pengaturan
            });
          }
          addToast('success', 'Database berhasil disinkronkan dan diunduh dari Google Sheets!');
        } else {
          addToast('success', result.message || 'Data berhasil dikirim ke Google Sheets!');
        }
      } else {
        addToast('error', `Sinkronisasi Gagal: ${result.error || 'Terjadi kesalahan sistem.'}`);
      }
    } catch (err: any) {
      addToast('error', `Koneksi Terputus: ${err.message || 'Gagal tersambung ke server proxy.'}`);
    } finally {
      setIsSyncing(false);
    }
  };

  // -------------------------------------------------------------
  // CLIENT DATABASE MANUAL BACKUP & RESTORE ACTIONS
  // -------------------------------------------------------------
  const handleDownloadBackup = () => {
    const backupObj = {
      peserta,
      juri,
      penilaian,
      pengaturan,
      backupDate: new Date().toISOString()
    };
    
    const jsonStr = JSON.stringify(backupObj, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(jsonStr);
    
    const link = document.createElement('a');
    link.setAttribute('href', dataUri);
    link.setAttribute('download', `BACKUP_DATABASE_FTBI_2026_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('success', 'File JSON cadangan database berhasil diunduh!');
  };

  const handleRestoreBackup = () => {
    if (!backupPasteArea.trim()) {
      addToast('warning', 'Silakan tempel string cadangan JSON terlebih dahulu.');
      return;
    }

    try {
      const parsed = JSON.parse(backupPasteArea);
      if (parsed.peserta && parsed.juri && parsed.penilaian) {
        setPeserta(parsed.peserta);
        setJuri(parsed.juri);
        setPenilaian(parsed.penilaian);
        if (parsed.pengaturan) setPengaturan(parsed.pengaturan);
        
        setIsBackupRestoreOpen(false);
        setBackupPasteArea('');
        addToast('success', 'Seluruh database berhasil dipulihkan dari cadangan JSON!');
      } else {
        addToast('error', 'Format JSON tidak valid atau struktur data tidak didukung.');
      }
    } catch (e) {
      addToast('error', 'Gagal memproses JSON. Pastikan data tidak korup.');
    }
  };

  if (!isMounted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-900 border-t-amber-400 rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-500">Menyiapkan Aplikasi Juri...</p>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // RENDER INTERFACES
  // -------------------------------------------------------------

  // A. UNAUTHENTICATED: LOGIN CANVAS VIEW
  if (!session.user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 flex flex-col items-center justify-center p-4 relative overflow-hidden" id="login-layout-panel">
        {/* Dynamic Batik SVGs floating in backdrop */}
        <div className="absolute top-10 left-10 opacity-5 scale-150 rotate-12">
          <BatikCloud className="w-96 h-48 text-amber-400" />
        </div>
        <div className="absolute bottom-10 right-10 opacity-5 scale-150 -rotate-12">
          <BatikCloud className="w-96 h-48 text-amber-400" />
        </div>

        {/* Traditional batik border row at top & bottom of login window */}
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-amber-300 overflow-hidden relative z-10">
          <div className="h-2 bg-amber-500 w-full" />
          
          {/* Brand header */}
          <div className="p-6 text-center space-y-2 bg-gradient-to-b from-blue-900 to-indigo-950 text-white border-b border-amber-400 relative">
            <div className="absolute top-2 right-2 opacity-15">
              <BatikCloud className="w-16 h-8 text-amber-400" />
            </div>
            <h1 className="text-lg font-serif font-black text-amber-400 leading-tight">
              APLIKASI JURI PENILAIAN FTBI SD 2026
            </h1>
            <p className="text-xs font-bold text-slate-100 tracking-wider">
              Festival Tunas Bahasa Ibu
            </p>
            <p className="text-[10px] text-amber-400 uppercase tracking-widest font-extrabold bg-blue-950/40 inline-block px-2.5 py-0.5 rounded-full">
              Tingkat Kecamatan • Cabang NEMBANG
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLoginSubmit} className="p-6 space-y-4" id="form-login">
            {/* Role Select */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Pilih Peran Akses *</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setLoginRole('Juri')}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                    loginRole === 'Juri' 
                      ? 'bg-blue-50 text-blue-900 border-blue-900 ring-1 ring-blue-900' 
                      : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                  }`}
                  id="login-role-juri"
                >
                  Juri Penilai
                </button>
                <button
                  type="button"
                  onClick={() => setLoginRole('Admin')}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                    loginRole === 'Admin' 
                      ? 'bg-blue-50 text-blue-900 border-blue-900 ring-1 ring-blue-900' 
                      : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                  }`}
                  id="login-role-admin"
                >
                  Panitia (Admin)
                </button>
              </div>
            </div>

            {/* Username */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Username / Nama belakang *</label>
              <div className="relative">
                <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  required
                  placeholder="Contoh: tatang"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="pl-9 pr-4 py-2 w-full bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden"
                  id="login-username-input"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Kata Sandi (Password) *</label>
              <div className="relative">
                <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="Masukkan Password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="pl-9 pr-4 py-2 w-full bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden"
                  id="login-password-input"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-2 py-2.5 bg-blue-900 hover:bg-blue-950 text-amber-400 border border-amber-400 font-extrabold rounded-xl text-sm shadow-md hover:scale-[1.01] transition-all cursor-pointer"
              id="btn-login-submit"
            >
              Masuk ke Aplikasi
            </button>
          </form>

          {/* Bottom decorative bar */}
          <BatikBorder className="h-4" />
        </div>



        <ToastNotification toasts={toasts} onDismiss={dismissToast} />
        <SweetAlertModal config={alertConfig} onClose={() => setAlertConfig(prev => ({ ...prev, isOpen: false }))} />
      </div>
    );
  }

  // B. AUTHENTICATED: DASHBOARD & APPLICATION VIEW
  const currentRole = session.user.role;

  // Sidebar link items (lowercase EYD rule as requested)
  const menuItems = [
    { id: 'dasbor', label: 'Dasbor', icon: LayoutDashboard, roles: ['Admin', 'Juri'] },
    { id: 'data-peserta', label: 'Data Peserta', icon: Users, roles: ['Admin'] },
    { id: 'data-juri', label: 'Data Juri', icon: UserCheck, roles: ['Admin'] },
    { id: 'penilaian', label: 'Penilaian', icon: ClipboardList, roles: ['Admin', 'Juri'] },
    { id: 'rekap-nilai', label: 'Rekap Nilai', icon: BarChart2, roles: ['Admin', 'Juri'] },
    { id: 'peringkat', label: 'Peringkat', icon: Medal, roles: ['Admin', 'Juri'] },
    { id: 'cetak', label: 'Cetak Hasil', icon: Printer, roles: ['Admin', 'Juri'] },
    { id: 'pengaturan', label: 'Pengaturan', icon: Settings, roles: ['Admin'] },
  ];

  return (
    <div className="min-h-screen bg-[#f4f7f9] flex flex-col md:flex-row text-slate-800 font-sans" id="main-app-layout">
      {/* 1. SIDEBAR (RESPONSIVE DRAWER ON MOBILE) */}
      <aside 
        className={`bg-[#003366] text-white w-72 shrink-0 flex flex-col justify-between border-r border-white/10 fixed md:sticky top-0 h-screen z-30 transition-transform duration-300 md:translate-x-0 print:hidden ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        id="app-sidebar"
      >
        <div className="flex flex-col h-full overflow-y-auto">
          {/* Decorative subtle overlay */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
          
          {/* Sidebar Brand Panel */}
          <div className="p-6 border-b border-white/10 bg-[#002244]/40 relative flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 bg-[#D4AF37] rounded-lg flex items-center justify-center text-[#003366] font-extrabold text-xl shadow-inner">
              F
            </div>
            <div>
              <h1 className="text-white font-bold text-base leading-none tracking-wide uppercase">FTBI SD 2026</h1>
              <p className="text-[#D4AF37] text-[10px] font-semibold tracking-widest uppercase mt-1">Kecamatan {pengaturan.kecamatan}</p>
            </div>
            {/* Close sidebar button on mobile */}
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="md:hidden text-slate-300 hover:text-white p-1 rounded-lg hover:bg-white/10 ml-auto cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Sidebar Menu Items (Lowercased based on EYD as requested) */}
          <nav className="flex-1 p-4 space-y-1.5 mt-2">
            {menuItems
              .filter(item => item.roles.includes(currentRole))
              .map(item => {
                const Icon = item.icon;
                const active = currentTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setCurrentTab(item.id); setIsSidebarOpen(false); }}
                    className={`w-full flex items-center gap-3.5 px-4 py-3 text-xs font-bold transition-all cursor-pointer ${
                      active 
                        ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-l-4 border-[#D4AF37] rounded-r-md' 
                        : 'text-white/70 hover:bg-white/5 hover:text-white rounded-md'
                    }`}
                    id={`sidebar-link-${item.id}`}
                  >
                    <Icon className={`w-4.5 h-4.5 shrink-0 ${active ? 'text-[#D4AF37]' : 'text-white/60'}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
          </nav>

          {/* Additional static information from premium theme */}
          <div className="p-5 bg-black/15 text-white/60 text-[10px] leading-relaxed border-t border-white/5 mt-auto shrink-0">
            <p className="uppercase tracking-wider font-semibold text-[8px] text-white/40 mb-1">penyelenggara</p>
            <p className="text-white/80 font-medium">Kecamatan {pengaturan.kecamatan}</p>
            <p className="text-white/80 text-[9px]">FTBI Sunda Cabang Lomba Nembang</p>
          </div>
        </div>

        {/* Sidebar Footer User Info & Backup Button */}
        <div className="p-4 border-t border-white/10 space-y-3 bg-[#002244]/60 shrink-0">
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-8 h-8 bg-[#002244] border border-[#D4AF37]/40 rounded-lg flex items-center justify-center text-[#D4AF37] shrink-0 font-bold text-xs uppercase shadow-inner">
              {session.user.username.substring(0, 2)}
            </div>
            <div className="truncate">
              <p className="text-xs font-bold text-slate-100 truncate capitalize leading-tight">{session.user.nama}</p>
              <p className="text-[9px] text-[#D4AF37] uppercase tracking-widest font-extrabold mt-0.5">{session.user.role}</p>
            </div>
          </div>

          {currentRole === 'Admin' && (
            <button
              onClick={() => setIsBackupRestoreOpen(true)}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-white/5 hover:bg-white/10 text-[10px] text-slate-300 font-bold rounded-lg border border-white/10 transition-colors cursor-pointer"
              id="sidebar-btn-backup-panel"
            >
              <FileJson className="w-3.5 h-3.5 text-[#D4AF37]" />
              Cadangkan Database
            </button>
          )}

          <button
            onClick={handleLogoutClick}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-rose-600/10 hover:bg-rose-600 text-[10px] text-rose-400 hover:text-white font-extrabold rounded-xl border border-rose-500/20 hover:border-rose-600 transition-colors cursor-pointer shadow-xs"
            id="sidebar-btn-logout"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Mobile background shade when sidebar open */}
      {isSidebarOpen && (
        <div 
          onClick={() => setIsSidebarOpen(false)} 
          className="fixed inset-0 bg-black/40 z-20 md:hidden print:hidden"
        />
      )}

      {/* 2. MAIN APPLICATION CONTENT PORT */}
      <div className="flex-1 flex flex-col min-h-screen max-w-full overflow-hidden">
        {/* Navigation Bar Header (Print-hidden) */}
        <header className="bg-white border-b border-slate-200/80 h-20 flex items-center justify-between px-8 sticky top-0 z-20 print:hidden shadow-sm">
          <div className="flex items-center gap-4">
            {/* Hamburger button on mobile */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden text-slate-600 p-2 hover:bg-slate-100 rounded-lg"
              id="mobile-hamburger-btn"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-serif font-black text-[#003366] border-2 border-[#003366] px-2 py-0.5 rounded-md shadow-xs hidden sm:inline-block uppercase tracking-wider">FTBI 2026</span>
              <h2 className="text-base md:text-lg font-black text-[#003366] capitalize leading-none tracking-tight">
                {menuItems.find(item => item.id === currentTab)?.label || currentTab}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-6">
            {/* Quick sync feedback on header if Sheets is configured */}
            {pengaturan.googleSheetsUrl && (
              <div className="hidden sm:flex items-center gap-1.5 text-[10px] font-bold text-slate-400 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full">
                <CloudLightning className="w-3.5 h-3.5 text-[#D4AF37]" />
                Cloud Sheets Aktif
              </div>
            )}
            
            {session.user && (
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">{session.user.role === 'Juri' ? 'Juri Aktif' : 'Administrator'}</p>
                  <p className="text-xs font-extrabold text-slate-700 mt-1">{session.user.nama}</p>
                </div>
                <div className="w-10 h-10 rounded-full bg-slate-100 border-2 border-[#D4AF37] flex items-center justify-center font-extrabold text-[#003366] text-xs shadow-sm uppercase">
                  {session.user.nama.substring(0, 2)}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Content viewport */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto" id="app-view-port">
          {currentTab === 'dasbor' && (
            <DasborView 
              peserta={peserta} 
              juri={juri} 
              penilaian={penilaian} 
              onNavigate={setCurrentTab} 
              currentRole={currentRole}
            />
          )}

          {currentTab === 'data-peserta' && (
            <PesertaView
              peserta={peserta}
              onAddPeserta={handleAddPeserta}
              onEditPeserta={handleEditPeserta}
              onDeletePeserta={handleDeletePeserta}
              onBulkImport={handleBulkImportPeserta}
              addToast={addToast}
              triggerAlert={triggerAlert}
            />
          )}

          {currentTab === 'data-juri' && (
            <JuriView
              juri={juri}
              onAddJuri={handleAddJuri}
              onEditJuri={handleEditJuri}
              onDeleteJuri={handleDeleteJuri}
              addToast={addToast}
              triggerAlert={triggerAlert}
            />
          )}

          {currentTab === 'penilaian' && (
            <PenilaianView
              peserta={peserta}
              currentJuri={juri.find(j => j.username === session.user?.username) || juri[0]}
              penilaian={penilaian}
              onSavePenilaian={handleSavePenilaian}
              addToast={addToast}
              triggerAlert={triggerAlert}
            />
          )}

          {currentTab === 'rekap-nilai' && (
            <RekapView
              peserta={peserta}
              juri={juri}
              penilaian={penilaian}
              onResetPenilaian={handleResetPenilaian}
              currentRole={currentRole}
              addToast={addToast}
              triggerAlert={triggerAlert}
            />
          )}

          {currentTab === 'peringkat' && (
            <PeringkatView
              peserta={peserta}
              juri={juri}
              penilaian={penilaian}
              addToast={addToast}
            />
          )}

          {currentTab === 'cetak' && (
            <CetakView
              peserta={peserta}
              juri={juri}
              penilaian={penilaian}
              pengaturan={pengaturan}
            />
          )}

          {currentTab === 'pengaturan' && (
            <PengaturanView
              pengaturan={pengaturan}
              onSavePengaturan={handleSavePengaturan}
              onSyncGoogleSheets={handleSyncGoogleSheets}
              isSyncing={isSyncing}
              addToast={addToast}
            />
          )}
        </main>
      </div>

      {/* -------------------------------------------------------------
          MODALS & FLOATING SYSTEMS
          ------------------------------------------------------------- */}

      {/* Manual Backup & Restore DB Modal */}
      {isBackupRestoreOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto" id="modal-backup-restore">
          <div className="bg-white rounded-2xl shadow-xl max-w-xl w-full overflow-hidden border border-amber-300 animate-zoomIn">
            <div className="p-5 bg-blue-900 text-white flex justify-between items-center border-b border-amber-400">
              <h3 className="text-lg font-serif font-bold text-amber-400 flex items-center gap-1.5">
                <Database className="w-5 h-5" />
                Cadangkan & Pulihkan Database JSON
              </h3>
              <button onClick={() => setIsBackupRestoreOpen(false)} className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide">Ekspor Cadangan</h4>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      Unduh file teks cadangan .json berisi seluruh data peserta, juri, dan nilai aktif untuk pengarsipan.
                    </p>
                  </div>
                  <button
                    onClick={handleDownloadBackup}
                    className="mt-4 flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-900 hover:bg-blue-950 text-amber-400 border border-amber-400 text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                    id="btn-download-db-backup"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Unduh File Cadangan
                  </button>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide">Impor Cadangan</h4>
                    <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                      Tempel teks JSON dari file cadangan yang telah Anda unduh sebelumnya untuk memulihkan seluruh data.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToast('info', 'Silakan tempel string JSON Anda pada kotak teks di bawah.')}
                    className="mt-4 flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Siapkan Pemulihan
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tempel (Paste) String Cadangan JSON di Sini:</label>
                <textarea
                  rows={6}
                  placeholder='{"peserta": [...], "juri": [...], "penilaian": [...]}'
                  value={backupPasteArea}
                  onChange={(e) => setBackupPasteArea(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-[10px] font-mono text-slate-800 focus:outline-hidden"
                  id="backup-paste-textarea"
                />
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsBackupRestoreOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 bg-white hover:bg-slate-50 text-sm font-medium cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleRestoreBackup}
                  className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-sm shadow-md cursor-pointer"
                  id="btn-execute-db-restore"
                >
                  Pulihkan Sekarang
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notice Engine */}
      <ToastNotification toasts={toasts} onDismiss={dismissToast} />

      {/* Beautiful overlay alerts (SweetAlert2 custom equivalent) */}
      <SweetAlertModal config={alertConfig} onClose={() => setAlertConfig(prev => ({ ...prev, isOpen: false }))} />
    </div>
  );
}
