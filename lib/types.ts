export interface Peserta {
  id: string;
  nomor: string;
  nama: string;
  jenisKelamin: 'L' | 'P';
  sekolah: string;
  kecamatan: string;
  cabangLomba: string;
  namaPendamping: string;
}

export interface Juri {
  id: string;
  nama: string;
  nip: string;
  instansi: string;
  noHp: string;
  username: string;
  password  : string;
  role: 'Admin' | 'Juri';
}

export interface KriteriaNilai {
  vokal: {
    artikulasi: number;
    teknikNembang: number;
    pedotan: number;
  };
  penghayatan: {
    penjiwaanIsi: number;
    penjiwaanMusikalitas: number;
    improvisasi: number;
  };
  penampilan: {
    mimikGestur: number;
    penguasaanPanggung: number;
  };
}

export interface Penilaian {
  id: string; // Format: `${pesertaId}_${juriId}`
  pesertaId: string;
  juriId: string;
  juriNama: string;
  vokal: {
    artikulasi: number;
    teknikNembang: number;
    pedotan: number;
  };
  penghayatan: {
    penjiwaanIsi: number;
    penjiwaanMusikalitas: number;
    improvisasi: number;
  };
  penampilan: {
    mimikGestur: number;
    penguasaanPanggung: number;
  };
  totalNilai: number;
  updatedAt: string;
}

export interface Pengaturan {
  namaFestival: string;
  kecamatan: string;
  kabupaten: string;
  tanggalPelaksanaan: string;
  tempatPelaksanaan: string;
  ketuaPanitia: string;
  nipKetuaPanitia: string;
  ketuaDewanJuri: string;
  nipKetuaDewanJuri: string;
  googleSheetsUrl: string;
}

export interface Session {
  user: {
    id: string;
    nama: string;
    username: string;
    role: 'Admin' | 'Juri';
  } | null;
  loginTime: number | null; // Timestamp for auto-logout check
}
