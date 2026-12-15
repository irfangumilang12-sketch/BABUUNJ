export type UserRole = 'customer' | 'petugas' | 'admin';

export type JenisLayanan = 'Titip Beli' | 'Joki Tugas' | 'Bantu Kost' | 'Lainnya';

export type StatusPesanan =
  | 'Menunggu petugas'
  | 'Diterima'
  | 'Sedang dikerjakan'
  | 'Menunggu konfirmasi'
  | 'Selesai'
  | 'Dibatalkan';

export type StatusVerifikasiPetugas =
  | 'Menunggu verifikasi admin'
  | 'Disetujui'
  | 'Ditolak';

export type AlasanPenolakanPreset =
  | 'Deadline terlalu mepet'
  | 'Sedang tidak available'
  | 'Di luar kemampuan'
  | 'Lainnya';

export type MetodePembayaran = 'Tunai' | 'QRIS';

export interface User {
  id: string;
  nama: string;
  email: string;
  role: UserRole;
  nomorWA: string;
  fakultas: string;
}

export interface Petugas extends User {
  role: 'petugas';
  nim: string;
  urlKTM: string;
  statusVerifikasi: StatusVerifikasiPetugas;
  alasanPenolakanVerifikasi?: string;
  statusOnline: boolean;
  ratingRataRata: number;
  aktif: boolean;
  totalTugasSelesai: number;
}

export interface PesananTimelineItem {
  status: StatusPesanan;
  waktu: string;
  keterangan: string;
}

export interface Pesanan {
  id: string;
  customerId: string;
  petugasId?: string;
  jenisLayanan: JenisLayanan;
  deskripsi: string;
  lokasi: string;
  deadline: string;
  budget: number;
  estimasiHargaBarang?: number;
  status: StatusPesanan;
  dibuatPada: string;
  fotoBuktiSelesai?: string;
  catatanBukti?: string;
  semuaPetugasMenolak?: boolean;
  alasanBatal?: string;
  timeline: PesananTimelineItem[];
}

export interface Penolakan {
  id: string;
  pesananId: string;
  petugasId: string;
  alasan: AlasanPenolakanPreset;
  detailAlasan?: string;
  waktu: string;
}

export interface ChatMessage {
  id: string;
  pesananId: string;
  pengirimId: string;
  isi: string;
  waktu: string;
}

export interface Ulasan {
  id: string;
  pesananId: string;
  customerId: string;
  petugasId: string;
  rating: number;
  komentar: string;
  waktu: string;
}

export interface Pembayaran {
  id: string;
  pesananId: string;
  metode: MetodePembayaran;
  jumlah: number;
  status: 'Menunggu' | 'Lunas';
  waktu: string;
}

export interface BabunjNotification {
  id: string;
  userId: string;
  judul: string;
  pesan: string;
  waktu: string;
  dibaca: boolean;
  pesananId?: string;
}

export interface BabunjState {
  users: User[];
  petugasList: Petugas[];
  pesananList: Pesanan[];
  penolakanList: Penolakan[];
  chatList: ChatMessage[];
  ulasanList: Ulasan[];
  pembayaranList: Pembayaran[];
  notifications: BabunjNotification[];
  activeCustomerId: string;
  activePetugasId: string;
  activeAdminId: string;
  currentRole: UserRole;
  isAuthenticated: boolean;
}
