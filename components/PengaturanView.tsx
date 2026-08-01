import React, { useState } from 'react';
import { Settings, Shield, Link2, Copy, Check, Terminal, Play, Save, RefreshCw, AlertCircle, Database } from 'lucide-react';
import { Pengaturan } from '../lib/types';

interface PengaturanViewProps {
  pengaturan: Pengaturan;
  onSavePengaturan: (p: Pengaturan) => void;
  onSyncGoogleSheets: (action: 'fetch' | 'push') => Promise<void>;
  isSyncing: boolean;
  addToast: (type: 'success' | 'warning' | 'error' | 'info', message: string) => void;
}

export const PengaturanView: React.FC<PengaturanViewProps> = ({
  pengaturan,
  onSavePengaturan,
  onSyncGoogleSheets,
  isSyncing,
  addToast
}) => {
  // Local Form states
  const [namaFestival, setNamaFestival] = useState(pengaturan.namaFestival);
  const [kecamatan, setKecamatan] = useState(pengaturan.kecamatan);
  const [kabupaten, setKabupaten] = useState(pengaturan.kabupaten);
  const [tanggalPelaksanaan, setTanggalPelaksanaan] = useState(pengaturan.tanggalPelaksanaan);
  const [tempatPelaksanaan, setTempatPelaksanaan] = useState(pengaturan.tempatPelaksanaan);
  
  const [ketuaPanitia, setKetuaPanitia] = useState(pengaturan.ketuaPanitia);
  const [nipKetuaPanitia, setNipKetuaPanitia] = useState(pengaturan.nipKetuaPanitia);
  const [ketuaDewanJuri, setKetuaDewanJuri] = useState(pengaturan.ketuaDewanJuri);
  const [nipKetuaDewanJuri, setNipKetuaDewanJuri] = useState(pengaturan.nipKetuaDewanJuri);
  
  const [googleSheetsUrl, setGoogleSheetsUrl] = useState(pengaturan.googleSheetsUrl);

  const [copiedCode, setCopiedCode] = useState(false);

  // Raw Google Apps Script to display for users to copy
  const googleAppsScriptCode = `/*
===================================================================
GOOGLE APPS SCRIPT DATABASE WEB APP - FTBI 2026
===================================================================
1. Buka Google Sheets (sheets.google.com), buat Spreadsheet baru.
2. Klik menu 'Ekstensi' -> 'Apps Script'.
3. Hapus seluruh kode bawaan, lalu tempelkan kode di bawah ini.
4. Klik tombol 'Terapkan' (Deploy) -> 'Penerapan baru'.
5. Pilih Jenis 'Aplikasi web' (Web app).
6. Atur:
   - Jalankan sebagai: 'Saya' (Me)
   - Yang memiliki akses: 'Siapa saja' (Anyone)
7. Klik 'Terapkan' (Deploy). Berikan seluruh izin yang diminta.
8. Salin URL Aplikasi Web (Web App URL) yang dihasilkan.
9. Tempel URL tersebut pada kolom input di bawah ini.
===================================================================
*/

function doPost(e) {
  try {
    var requestData = JSON.parse(e.postData.contents);
    var action = requestData.action;
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // Inisialisasi lembar kerja otomatis
    initSheets(ss);
    
    if (action === "fetch") {
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        data: {
          peserta: readSheet(ss, "Peserta"),
          juri: readSheet(ss, "Juri"),
          penilaian: readSheet(ss, "Penilaian"),
          pengaturan: readPengaturan(ss)
        }
      })).setMimeType(ContentService.MimeType.JSON);
    } 
    
    if (action === "push") {
      var data = requestData.data;
      if (data.peserta) writeSheet(ss, "Peserta", data.peserta);
      if (data.juri) writeSheet(ss, "Juri", data.juri);
      if (data.penilaian) writeSheet(ss, "Penilaian", data.penilaian);
      if (data.pengaturan) writePengaturan(ss, data.pengaturan);
      
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        message: "Sinkronisasi Google Sheets Berhasil!"
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: "Aksi tidak didukung."
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function initSheets(ss) {
  var sheets = ["Peserta", "Juri", "Penilaian", "Pengaturan"];
  for (var i = 0; i < sheets.length; i++) {
    var sheet = ss.getSheetByName(sheets[i]);
    if (!sheet) {
      ss.insertSheet(sheets[i]);
    }
  }
}

function readSheet(ss, name) {
  var sheet = ss.getSheetByName(name);
  var values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  
  var headers = values[0];
  var list = [];
  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      var val = row[j];
      if (typeof val === "string" && (val.indexOf("{") === 0 || val.indexOf("[") === 0)) {
        try { obj[headers[j]] = JSON.parse(val); } catch(e) { obj[headers[j]] = val; }
      } else {
        obj[headers[j]] = val;
      }
    }
    list.push(obj);
  }
  return list;
}

function writeSheet(ss, name, data) {
  var sheet = ss.getSheetByName(name);
  sheet.clear();
  if (data.length === 0) return;
  
  var headers = Object.keys(data[0]);
  sheet.appendRow(headers);
  
  var rows = [];
  for (var i = 0; i < data.length; i++) {
    var row = [];
    for (var j = 0; j < headers.length; j++) {
      var val = data[i][headers[j]];
      if (typeof val === "object" && val !== null) {
        row.push(JSON.stringify(val));
      } else {
        row.push(val);
      }
    }
    rows.push(row);
  }
  
  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }
}

function readPengaturan(ss) {
  var sheet = ss.getSheetByName("Pengaturan");
  var values = sheet.getDataRange().getValues();
  if (values.length <= 1) return null;
  
  var obj = {};
  for (var i = 1; i < values.length; i++) {
    var key = values[i][0];
    var val = values[i][1];
    obj[key] = val;
  }
  return obj;
}

function writePengaturan(ss, data) {
  var sheet = ss.getSheetByName("Pengaturan");
  sheet.clear();
  sheet.appendRow(["Kunci", "Nilai"]);
  
  var keys = Object.keys(data);
  for (var i = 0; i < keys.length; i++) {
    sheet.appendRow([keys[i], data[keys[i]]]);
  }
}`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(googleAppsScriptCode);
    setCopiedCode(true);
    addToast('success', 'Kode Google Apps Script berhasil disalin!');
    setTimeout(() => setCopiedCode(false), 3000);
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaFestival || !kecamatan || !kabupaten || !tanggalPelaksanaan || !tempatPelaksanaan || !ketuaPanitia || !ketuaDewanJuri) {
      addToast('warning', 'Seluruh formulir wajib bertanda bintang (*) harus diisi.');
      return;
    }

    onSavePengaturan({
      namaFestival: namaFestival.trim(),
      kecamatan: kecamatan.trim(),
      kabupaten: kabupaten.trim(),
      tanggalPelaksanaan,
      tempatPelaksanaan: tempatPelaksanaan.trim(),
      ketuaPanitia: ketuaPanitia.toLowerCase().trim(),
      nipKetuaPanitia: nipKetuaPanitia.trim(),
      ketuaDewanJuri: ketuaDewanJuri.toLowerCase().trim(),
      nipKetuaDewanJuri: nipKetuaDewanJuri.trim(),
      googleSheetsUrl: googleSheetsUrl.trim()
    });

    addToast('success', 'Identitas Acara & Pengaturan berhasil disimpan!');
  };

  return (
    <div className="space-y-6 animate-fadeIn" id="settings-view-root">
      {/* Settings Form Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Header bar */}
        <div className="p-6 bg-gradient-to-r from-[#003366] to-[#002244] text-white flex items-center gap-3 border-b-2 border-[#D4AF37]">
          <Settings className="w-6 h-6 text-[#D4AF37]" />
          <div>
            <h2 className="text-xl font-serif font-black text-[#D4AF37]">Pengaturan Aplikasi</h2>
            <p className="text-slate-300 text-xs mt-1">Konfigurasi data wilayah pelaksana, penandatangan sertifikat, serta integrasi spreadsheet.</p>
          </div>
        </div>

        <form onSubmit={handleSaveSubmit} className="p-6 space-y-6">
          {/* Section 1: Identitas Acara */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#003366] border-b border-slate-100 pb-2 flex items-center gap-2">
              <span className="bg-[#003366]/5 text-[#003366] w-5 h-5 rounded-full flex items-center justify-center text-xs font-mono">1</span>
              Identitas Acara & Wilayah Lomba
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Festival / Acara *</label>
                <input
                  type="text"
                  required
                  value={namaFestival}
                  onChange={(e) => setNamaFestival(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                  id="settings-nama-festival"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kecamatan Pelaksana *</label>
                <input
                  type="text"
                  required
                  value={kecamatan}
                  onChange={(e) => setKecamatan(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                  id="settings-kecamatan"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Kabupaten *</label>
                <input
                  type="text"
                  required
                  value={kabupaten}
                  onChange={(e) => setKabupaten(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                  id="settings-kabupaten"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Pelaksanaan *</label>
                <input
                  type="date"
                  required
                  value={tanggalPelaksanaan}
                  onChange={(e) => setTanggalPelaksanaan(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                  id="settings-tanggal"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tempat / Gedung Pelaksanaan *</label>
                <input
                  type="text"
                  required
                  value={tempatPelaksanaan}
                  onChange={(e) => setTempatPelaksanaan(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                  id="settings-tempat"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Pejabat Penandatangan */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#003366] border-b border-slate-100 pb-2 flex items-center gap-2">
              <span className="bg-[#003366]/5 text-[#003366] w-5 h-5 rounded-full flex items-center justify-center text-xs font-mono">2</span>
              Pejabat Penandatangan Berita Acara & Piagam
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Ketua Panitia Pelaksana *</label>
                <input
                  type="text"
                  required
                  placeholder="Nama Lengkap & Gelar (Huruf Kecil)"
                  value={ketuaPanitia}
                  onChange={(e) => setKetuaPanitia(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366] capitalize"
                  id="settings-ketua-panitia"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">NIP Ketua Panitia</label>
                <input
                  type="text"
                  placeholder="Masukkan NIP (Opsional)"
                  value={nipKetuaPanitia}
                  onChange={(e) => setNipKetuaPanitia(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                  id="settings-nip-panitia"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Ketua Dewan Juri *</label>
                <input
                  type="text"
                  required
                  placeholder="Nama Lengkap & Gelar (Huruf Kecil)"
                  value={ketuaDewanJuri}
                  onChange={(e) => setKetuaDewanJuri(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366] capitalize"
                  id="settings-ketua-juri"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">NIP Ketua Dewan Juri</label>
                <input
                  type="text"
                  placeholder="Masukkan NIP (Opsional)"
                  value={nipKetuaDewanJuri}
                  onChange={(e) => setNipKetuaDewanJuri(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                  id="settings-nip-juri"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Google Sheets Synchronization */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#003366] border-b border-slate-100 pb-2 flex items-center gap-2">
              <span className="bg-[#003366]/5 text-[#003366] w-5 h-5 rounded-full flex items-center justify-center text-xs font-mono">3</span>
              Sinkronisasi Database Google Sheets
            </h3>

            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-xs text-amber-900 flex gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
              <div>
                <p className="font-bold">Informasi Database:</p>
                <p className="mt-1 leading-relaxed text-slate-700">
                  Secara bawaan, aplikasi menyimpan seluruh data peserta, juri, dan nilai secara offline di dalam browser Anda (Local Storage). Dengan menyambungkan Google Sheets, data Anda akan disimpan secara cloud, aman, dan dapat diakses bersamaan oleh dewan juri dari HP/Laptop masing-masing!
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Google Apps Script Web App URL</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://script.google.com/macros/s/.../exec"
                  value={googleSheetsUrl}
                  onChange={(e) => setGoogleSheetsUrl(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs font-mono text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-[#003366]"
                  id="settings-sheets-url"
                />
              </div>
            </div>

            {googleSheetsUrl && (
              <div className="flex gap-2 justify-start pt-2">
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() => onSyncGoogleSheets('fetch')}
                  className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-xl text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                  id="btn-sync-fetch"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                  Ambil Data dari Sheets (Fetch)
                </button>
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() => onSyncGoogleSheets('push')}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#003366]/5 hover:bg-[#003366]/10 text-[#003366] border border-[#003366]/10 rounded-xl text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                  id="btn-sync-push"
                >
                  <Database className="w-3.5 h-3.5" />
                  Kirim Data ke Sheets (Push Backup)
                </button>
              </div>
            )}
          </div>

          {/* Submit button */}
          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="flex items-center gap-1.5 px-6 py-2.5 bg-[#003366] hover:bg-[#002244] text-[#D4AF37] border border-[#D4AF37] font-bold rounded-xl text-sm shadow-md cursor-pointer hover:scale-[1.01] transition-all"
              id="btn-save-settings"
            >
              <Save className="w-4 h-4" />
              Simpan Pengaturan
            </button>
          </div>
        </form>
      </div>

      {/* Code Tutorial & copy board Card */}
      <div className="bg-slate-900 rounded-2xl border border-slate-800 shadow-xl overflow-hidden text-slate-300">
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Terminal className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-serif font-bold text-white">Panduan Integrasi Google Sheets</h3>
          </div>
          <button
            onClick={handleCopyCode}
            className="flex items-center gap-1 px-3 py-1 bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-bold rounded-lg border border-slate-700 transition-colors cursor-pointer"
            id="btn-copy-script"
          >
            {copiedCode ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Disalin!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Salin Kode
              </>
            )}
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Steps text */}
            <div className="text-xs leading-relaxed space-y-3 font-sans">
              <p className="text-slate-200 font-bold">Langkah-langkah Menyiapkan Database Cloud:</p>
              <ul className="list-decimal pl-4 space-y-2 text-slate-400">
                <li>Buka Google Drive Anda, buat sebuah <strong>Google Spreadsheet baru</strong>.</li>
                <li>Beri nama spreadsheet Anda (misalnya: <code>Database Juri FTBI 2026</code>).</li>
                <li>Klik menu <strong>Extensions</strong> di atas, lalu pilih <strong>Apps Script</strong>.</li>
                <li>Hapus seluruh baris kode kosong bawaan yang ada di editor Apps Script.</li>
                <li>Klik tombol <strong>Salin Kode</strong> di kanan atas panel hitam ini, kemudian tempelkan (Paste) ke editor Apps Script.</li>
                <li>Klik ikon Disket (Save) di editor Google Apps Script.</li>
                <li>Klik tombol biru <strong>Deploy (Terapkan)</strong> &gt; <strong>Penerapan baru (New deployment)</strong>.</li>
                <li>Klik roda gigi, pilih tipe <strong>Aplikasi web (Web app)</strong>.</li>
                <li>Tulis deskripsi, atur <strong>Execute as: {'"Me"'} (Saya)</strong>, dan <strong>Who has access: {'"Siapa saja"'} (Anyone)</strong>.</li>
                <li>Klik <strong>Deploy</strong>. Salin seluruh URL aplikasi web panjang yang diakhiri dengan <code>/exec</code>.</li>
                <li>Tempelkan URL tersebut ke dalam inputan konfigurasi di atas dan simpan pengaturan!</li>
              </ul>
            </div>

            {/* Script preview */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 relative max-h-[280px] overflow-y-auto">
              <pre className="text-[10px] font-mono leading-relaxed text-amber-400/80">
                {googleAppsScriptCode}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
