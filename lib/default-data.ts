import { Peserta, Juri, Penilaian, Pengaturan } from './types';

export const defaultPengaturan: Pengaturan = {
  namaFestival: "Festival Tunas Bahasa Ibu (FTBI) SD",
  kecamatan: "Sukasari",
  kabupaten: "Sumedang",
  tanggalPelaksanaan: "2026-08-15",
  tempatPelaksanaan: "SDN Sukasari I, Kecamatan Sukasari",
  ketuaPanitia: "dr. h. dadang hermawan, m.pd.",
  nipKetuaPanitia: "197204151998031002",
  ketuaDewanJuri: "h. tatang sutisna, s.sen.",
  nipKetuaDewanJuri: "197503122002121002",
  googleSheetsUrl: ""
};

export const defaultJuri: Juri[] = [
  {
    id: "admin",
    nama: "Panitia Admin",
    nip: "198801012015041001",
    instansi: "Dinas Pendidikan Kecamatan Sukasari",
    noHp: "081122334455",
    username: "admin",
    password: "admin123",
    role: "Admin"
  },
  {
    id: "juri1",
    nama: "h. tatang sutisna, s.sen.",
    nip: "197503122002121002",
    instansi: "Dewan Kesenian Kabupaten Sumedang",
    noHp: "081234567890",
    username: "tatang",
    password: "tatang123",
    role: "Juri"
  },
  {
    id: "juri2",
    nama: "dra. hj. euis komariah",
    nip: "196805241994032001",
    instansi: "ISBI Bandung",
    noHp: "082345678901",
    username: "euis",
    password: "euis123",
    role: "Juri"
  },
  {
    id: "juri3",
    nama: "dadan sutisna, s.s.",
    nip: "198011052008011003",
    instansi: "Yayasan Kebudayaan Rancage",
    noHp: "083456789012",
    username: "dadan",
    password: "dadan123",
    role: "Juri"
  }
];

export const defaultPeserta: Peserta[] = [
  {
    id: "p1",
    nomor: "01",
    nama: "Asep Kurnia",
    jenisKelamin: "L",
    sekolah: "SDN Sukasari I",
    kecamatan: "Sukasari",
    cabangLomba: "Nembang",
    namaPendamping: "Budi Setiadi, S.Pd."
  },
  {
    id: "p2",
    nomor: "02",
    nama: "Neng Lilis Rosdiana",
    jenisKelamin: "P",
    sekolah: "SDN Cibeureum II",
    kecamatan: "Sukasari",
    cabangLomba: "Nembang",
    namaPendamping: "Siti Aminah, S.Pd.I"
  },
  {
    id: "p3",
    nomor: "03",
    nama: "Cecep Herdiana",
    jenisKelamin: "L",
    sekolah: "SDN Margamukti",
    kecamatan: "Sukasari",
    cabangLomba: "Nembang",
    namaPendamping: "Agus Mulyana, S.Pd."
  },
  {
    id: "p4",
    nomor: "04",
    nama: "Ratih Purnamasari",
    jenisKelamin: "P",
    sekolah: "SDN Jatihurip",
    kecamatan: "Sukasari",
    cabangLomba: "Nembang",
    namaPendamping: "Dewi Lestari, S.Hum."
  },
  {
    id: "p5",
    nomor: "05",
    nama: "Yudi Guntara",
    jenisKelamin: "L",
    sekolah: "SDN Tanjungsari III",
    kecamatan: "Sukasari",
    cabangLomba: "Nembang",
    namaPendamping: "Eman Sulaeman, S.Pd."
  },
  {
    id: "p6",
    nomor: "06",
    nama: "Siti Rahmawati",
    jenisKelamin: "P",
    sekolah: "SDN Sirnasari",
    kecamatan: "Sukasari",
    cabangLomba: "Nembang",
    namaPendamping: "Yuni Kartika, S.Pd."
  }
];

// Helper to calculate total value using weights:
// Vokal (40%), Penghayatan (35%), Penampilan (25%)
export function calculateWeightedTotal(
  vokal: { artikulasi: number; teknikNembang: number; pedotan: number },
  penghayatan: { penjiwaanIsi: number; penjiwaanMusikalitas: number; improvisasi: number },
  penampilan: { mimikGestur: number; penguasaanPanggung: number }
): number {
  const avgVokal = (vokal.artikulasi + vokal.teknikNembang + vokal.pedotan) / 3;
  const avgPenghayatan = (penghayatan.penjiwaanIsi + penghayatan.penjiwaanMusikalitas + penghayatan.improvisasi) / 3;
  const avgPenampilan = (penampilan.mimikGestur + penampilan.penguasaanPanggung) / 2;

  const total = (avgVokal * 0.40) + (avgPenghayatan * 0.35) + (avgPenampilan * 0.25);
  return Math.round(total * 100) / 100; // Two decimal places
}

export const defaultPenilaian: Penilaian[] = [
  // Asep Kurnia (p1)
  {
    id: "p1_juri1",
    pesertaId: "p1",
    juriId: "juri1",
    juriNama: "h. tatang sutisna, s.sen.",
    vokal: { artikulasi: 85, teknikNembang: 88, pedotan: 84 },
    penghayatan: { penjiwaanIsi: 86, penjiwaanMusikalitas: 84, improvisasi: 85 },
    penampilan: { mimikGestur: 88, penguasaanPanggung: 85 },
    totalNilai: calculateWeightedTotal(
      { artikulasi: 85, teknikNembang: 88, pedotan: 84 },
      { penjiwaanIsi: 86, penjiwaanMusikalitas: 84, improvisasi: 85 },
      { mimikGestur: 88, penguasaanPanggung: 85 }
    ),
    updatedAt: "2026-07-31T20:10:00Z"
  },
  {
    id: "p1_juri2",
    pesertaId: "p1",
    juriId: "juri2",
    juriNama: "dra. hj. euis komariah",
    vokal: { artikulasi: 84, teknikNembang: 86, pedotan: 85 },
    penghayatan: { penjiwaanIsi: 85, penjiwaanMusikalitas: 87, improvisasi: 84 },
    penampilan: { mimikGestur: 86, penguasaanPanggung: 87 },
    totalNilai: calculateWeightedTotal(
      { artikulasi: 84, teknikNembang: 86, pedotan: 85 },
      { penjiwaanIsi: 85, penjiwaanMusikalitas: 87, improvisasi: 84 },
      { mimikGestur: 86, penguasaanPanggung: 87 }
    ),
    updatedAt: "2026-07-31T20:12:00Z"
  },
  {
    id: "p1_juri3",
    pesertaId: "p1",
    juriId: "juri3",
    juriNama: "dadan sutisna, s.s.",
    vokal: { artikulasi: 88, teknikNembang: 85, pedotan: 86 },
    penghayatan: { penjiwaanIsi: 87, penjiwaanMusikalitas: 86, improvisasi: 88 },
    penampilan: { mimikGestur: 85, penguasaanPanggung: 86 },
    totalNilai: calculateWeightedTotal(
      { artikulasi: 88, teknikNembang: 85, pedotan: 86 },
      { penjiwaanIsi: 87, penjiwaanMusikalitas: 86, improvisasi: 88 },
      { mimikGestur: 85, penguasaanPanggung: 86 }
    ),
    updatedAt: "2026-07-31T20:14:00Z"
  },

  // Neng Lilis Rosdiana (p2)
  {
    id: "p2_juri1",
    pesertaId: "p2",
    juriId: "juri1",
    juriNama: "h. tatang sutisna, s.sen.",
    vokal: { artikulasi: 92, teknikNembang: 94, pedotan: 90 },
    penghayatan: { penjiwaanIsi: 91, penjiwaanMusikalitas: 93, improvisasi: 92 },
    penampilan: { mimikGestur: 90, penguasaanPanggung: 92 },
    totalNilai: calculateWeightedTotal(
      { artikulasi: 92, teknikNembang: 94, pedotan: 90 },
      { penjiwaanIsi: 91, penjiwaanMusikalitas: 93, improvisasi: 92 },
      { mimikGestur: 90, penguasaanPanggung: 92 }
    ),
    updatedAt: "2026-07-31T20:20:00Z"
  },
  {
    id: "p2_juri2",
    pesertaId: "p2",
    juriId: "juri2",
    juriNama: "dra. hj. euis komariah",
    vokal: { artikulasi: 91, teknikNembang: 90, pedotan: 93 },
    penghayatan: { penjiwaanIsi: 93, penjiwaanMusikalitas: 90, improvisasi: 91 },
    penampilan: { mimikGestur: 92, penguasaanPanggung: 91 },
    totalNilai: calculateWeightedTotal(
      { artikulasi: 91, teknikNembang: 90, pedotan: 93 },
      { penjiwaanIsi: 93, penjiwaanMusikalitas: 90, improvisasi: 91 },
      { mimikGestur: 92, penguasaanPanggung: 91 }
    ),
    updatedAt: "2026-07-31T20:22:00Z"
  },
  {
    id: "p2_juri3",
    pesertaId: "p2",
    juriId: "juri3",
    juriNama: "dadan sutisna, s.s.",
    vokal: { artikulasi: 94, teknikNembang: 92, pedotan: 93 },
    penghayatan: { penjiwaanIsi: 90, penjiwaanMusikalitas: 92, improvisasi: 93 },
    penampilan: { mimikGestur: 93, penguasaanPanggung: 90 },
    totalNilai: calculateWeightedTotal(
      { artikulasi: 94, teknikNembang: 92, pedotan: 93 },
      { penjiwaanIsi: 90, penjiwaanMusikalitas: 92, improvisasi: 93 },
      { mimikGestur: 93, penguasaanPanggung: 90 }
    ),
    updatedAt: "2026-07-31T20:24:00Z"
  },

  // Cecep Herdiana (p3)
  {
    id: "p3_juri1",
    pesertaId: "p3",
    juriId: "juri1",
    juriNama: "h. tatang sutisna, s.sen.",
    vokal: { artikulasi: 80, teknikNembang: 82, pedotan: 79 },
    penghayatan: { penjiwaanIsi: 81, penjiwaanMusikalitas: 80, improvisasi: 81 },
    penampilan: { mimikGestur: 82, penguasaanPanggung: 80 },
    totalNilai: calculateWeightedTotal(
      { artikulasi: 80, teknikNembang: 82, pedotan: 79 },
      { penjiwaanIsi: 81, penjiwaanMusikalitas: 80, improvisasi: 81 },
      { mimikGestur: 82, penguasaanPanggung: 80 }
    ),
    updatedAt: "2026-07-31T20:30:00Z"
  },
  {
    id: "p3_juri2",
    pesertaId: "p3",
    juriId: "juri2",
    juriNama: "dra. hj. euis komariah",
    vokal: { artikulasi: 81, teknikNembang: 80, pedotan: 82 },
    penghayatan: { penjiwaanIsi: 79, penjiwaanMusikalitas: 82, improvisasi: 80 },
    penampilan: { mimikGestur: 81, penguasaanPanggung: 83 },
    totalNilai: calculateWeightedTotal(
      { artikulasi: 81, teknikNembang: 80, pedotan: 82 },
      { penjiwaanIsi: 79, penjiwaanMusikalitas: 82, improvisasi: 80 },
      { mimikGestur: 81, penguasaanPanggung: 83 }
    ),
    updatedAt: "2026-07-31T20:32:00Z"
  },
  {
    id: "p3_juri3",
    pesertaId: "p3",
    juriId: "juri3",
    juriNama: "dadan sutisna, s.s.",
    vokal: { artikulasi: 79, teknikNembang: 81, pedotan: 80 },
    penghayatan: { penjiwaanIsi: 82, penjiwaanMusikalitas: 81, improvisasi: 80 },
    penampilan: { mimikGestur: 80, penguasaanPanggung: 82 },
    totalNilai: calculateWeightedTotal(
      { artikulasi: 79, teknikNembang: 81, pedotan: 80 },
      { penjiwaanIsi: 82, penjiwaanMusikalitas: 81, improvisasi: 80 },
      { mimikGestur: 80, penguasaanPanggung: 82 }
    ),
    updatedAt: "2026-07-31T20:34:00Z"
  }
];
