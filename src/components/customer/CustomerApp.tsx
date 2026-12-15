import {
  AlertTriangle,
  Bell,
  BookOpen,
  ChevronRight,
  Clock,
  Home,
  History,
  LogOut,
  MapPin,
  MoreHorizontal,
  Plus,
  RotateCcw,
  ShoppingBag,
  User as UserIcon,
  UserPlus,
} from 'lucide-react';
import React, {useState} from 'react';
import {useBabunj} from '../../services/babunjStore';
import {JenisLayanan, Pesanan} from '../../types/babunj';
import {formatDeadline, formatRupiah} from '../../utils/formatters';
import {BrandLogo} from '../BrandLogo';
import {PWAInstallButton} from '../PWAInstallButton';
import {StatusBadge} from '../StatusBadge';
import {CustomerOrderDetail} from './CustomerOrderDetail';
import {OrderFormModal} from './OrderFormModal';

type CustomerTab = 'beranda' | 'pesanan' | 'riwayat' | 'profil';

interface CustomerAppProps {
  onOpenPetugasRegister: () => void;
}

const SERVICE_CARDS: {
  jenis: JenisLayanan;
  title: string;
  subtitle: string;
  Icon: React.ComponentType<{className?: string}>;
  accentBg: string;
}[] = [
  {
    jenis: 'Titip Beli',
    title: 'Titip Beli',
    subtitle: 'Kantin FE, kopi, fotokopi',
    Icon: ShoppingBag,
    accentBg: 'bg-emerald-800 text-amber-300',
  },
  {
    jenis: 'Joki Tugas',
    title: 'Joki Tugas',
    subtitle: 'Slide, sitasi, ketik rapi',
    Icon: BookOpen,
    accentBg: 'bg-amber-400 text-emerald-950',
  },
  {
    jenis: 'Bantu Kost',
    title: 'Bantu Kost',
    subtitle: 'Beberes, angkat barang',
    Icon: Home,
    accentBg: 'bg-emerald-700 text-white',
  },
  {
    jenis: 'Lainnya',
    title: 'Lainnya',
    subtitle: 'Antre berkas & suruh lain',
    Icon: MoreHorizontal,
    accentBg: 'bg-slate-800 text-amber-300',
  },
];

export const CustomerApp: React.FC<CustomerAppProps> = ({onOpenPetugasRegister}) => {
  const {
    state,
    activeCustomer,
    setActiveCustomer,
    getOnlineApprovedPetugas,
    getPetugasById,
    tandaiNotifikasiDibaca,
    logout,
  } = useBabunj();

  const [tab, setTab] = useState<CustomerTab>('beranda');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formInitialLayanan, setFormInitialLayanan] = useState<JenisLayanan>('Titip Beli');
  const [prefillOrder, setPrefillOrder] = useState<{
    jenisLayanan: JenisLayanan;
    deskripsi: string;
    lokasi: string;
    budget: number;
    estimasiHargaBarang?: number;
  } | undefined>(undefined);

  const customerOrders = state.pesananList.filter(
    (p) => p.customerId === activeCustomer.id,
  );
  const activeOrders = customerOrders.filter(
    (p) => p.status !== 'Selesai' && p.status !== 'Dibatalkan',
  );
  const historyOrders = customerOrders.filter(
    (p) => p.status === 'Selesai' || p.status === 'Dibatalkan',
  );
  const unreadNotifs = state.notifications.filter(
    (n) => n.userId === activeCustomer.id && !n.dibaca,
  );
  const onlinePetugasCount = getOnlineApprovedPetugas().length;

  const selectedOrder = selectedOrderId
    ? state.pesananList.find((p) => p.id === selectedOrderId)
    : undefined;

  const openNewOrder = (jenis: JenisLayanan) => {
    setPrefillOrder(undefined);
    setFormInitialLayanan(jenis);
    setFormOpen(true);
  };

  const handlePesanLagi = (ord: Pesanan) => {
    setPrefillOrder({
      jenisLayanan: ord.jenisLayanan,
      deskripsi: ord.deskripsi,
      lokasi: ord.lokasi,
      budget: ord.budget,
      estimasiHargaBarang: ord.estimasiHargaBarang,
    });
    setFormOpen(true);
  };

  return (
    <div className="flex flex-col min-h-full bg-slate-50">
      {/* Compact Sticky Top App Bar (<= 56px) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md">
        <BrandLogo size="sm" />
        <div className="flex items-center gap-2">
          <PWAInstallButton compact />
          <button
            type="button"
            onClick={() => openNewOrder('Titip Beli')}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl bg-emerald-800 px-3 text-xs font-bold text-white hover:bg-emerald-900 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Pesan</span>
          </button>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <main className="flex-1 px-4 pt-4 pb-24">
        {selectedOrder ? (
          <CustomerOrderDetail
            pesanan={selectedOrder}
            onBack={() => setSelectedOrderId(null)}
          />
        ) : tab === 'beranda' ? (
          <div className="space-y-5">
            {/* Sapaan singkat */}
            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-xs text-slate-500">Halo, sivitas UNJ</p>
                <h1 className="truncate font-display text-lg font-extrabold text-slate-900">
                  {activeCustomer.nama.split(' ').slice(0, 2).join(' ')}
                </h1>
              </div>
              <div className="text-right shrink-0">
                <p className="font-mono-num text-xs font-bold text-emerald-800">
                  {onlinePetugasCount} Petugas Online
                </p>
                <p className="text-[11px] text-slate-500">Kampus Rawamangun</p>
              </div>
            </div>

            {/* Banner Info Kampus */}
            <div className="relative overflow-hidden rounded-3xl bg-emerald-950 text-white shadow-sm">
              <img
                src="/src/assets/images/banner_kampus_unj_1796746268393.jpg"
                alt="Suasana Kampus UNJ Rawamangun"
                referrerPolicy="no-referrer"
                className="h-36 w-full object-cover opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-emerald-950/60 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-[11px] font-bold tracking-wide text-amber-300">
                  UNJ SURUH DIGITAL
                </p>
                <h2 className="mt-0.5 font-display text-base font-extrabold leading-snug text-white">
                  Mager keluar gedung? Suruh anak UNJ aja.
                </h2>
              </div>
            </div>

            {/* Notifikasi Penting */}
            {unreadNotifs.length > 0 && (
              <div className="space-y-2">
                {unreadNotifs.slice(0, 2).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      tandaiNotifikasiDibaca(n.id);
                      if (n.pesananId) setSelectedOrderId(n.pesananId);
                    }}
                    className="flex w-full items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-left transition hover:bg-amber-100/70"
                  >
                    <Bell className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-amber-950">{n.judul}</p>
                      <p className="mt-0.5 text-xs text-amber-900 line-clamp-2">{n.pesan}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-amber-700 mt-1" />
                  </button>
                ))}
              </div>
            )}

            {/* 4 Pilihan Layanan */}
            <section>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Mau suruh apa hari ini?
                </h3>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {SERVICE_CARDS.map((card) => {
                  const Icon = card.Icon;
                  return (
                    <button
                      key={card.jenis}
                      type="button"
                      onClick={() => openNewOrder(card.jenis)}
                      className="flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-3.5 text-left transition hover:border-emerald-700/40 active:scale-[0.98]"
                    >
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.accentBg}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <p className="mt-3 font-display text-sm font-bold text-slate-900">
                        {card.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">{card.subtitle}</p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Pesanan Aktif */}
            <section>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Pesanan Aktif ({activeOrders.length})
                </h3>
                {activeOrders.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setTab('pesanan')}
                    className="text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    Lihat semua
                  </button>
                )}
              </div>

              {activeOrders.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center space-y-2.5">
                  <p className="text-sm font-semibold text-slate-700">
                    Belum ada pesanan aktif
                  </p>
                  <p className="text-xs text-slate-500">
                    Pilih salah satu layanan di atas untuk mulai pesan jasa mahasiswa UNJ.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {activeOrders.map((ord) => {
                    const ptg = ord.petugasId ? getPetugasById(ord.petugasId) : undefined;
                    return (
                      <button
                        key={ord.id}
                        type="button"
                        onClick={() => setSelectedOrderId(ord.id)}
                        className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-emerald-700/40 active:scale-[0.99]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5 text-xs text-slate-500">
                              <span className="font-bold text-emerald-800">
                                {ord.jenisLayanan}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-num">{ord.id}</span>
                            </div>
                            <p className="mt-1 text-sm font-semibold text-slate-900 line-clamp-2">
                              {ord.deskripsi}
                            </p>
                          </div>
                          <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 mt-1" />
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <StatusBadge status={ord.status} />
                          <span className="font-mono-num text-xs font-bold text-slate-800">
                            {formatRupiah(ord.budget + (ord.estimasiHargaBarang || 0))}
                          </span>
                        </div>

                        {ord.semuaPetugasMenolak && (
                          <div className="mt-2.5 flex items-center gap-1.5 rounded-xl bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900">
                            <AlertTriangle className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                            <span>Butuh penyesuaian deadline atau batalkan</span>
                          </div>
                        )}

                        {ptg && (
                          <p className="mt-2 text-[11px] text-slate-500">
                            Petugas: <span className="font-semibold text-slate-700">{ptg.nama}</span>
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        ) : tab === 'pesanan' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h1 className="font-display text-lg font-extrabold text-slate-900">
                Status Pesanan Berjalan
              </h1>
              <button
                type="button"
                onClick={() => openNewOrder('Titip Beli')}
                className="min-h-[40px] rounded-xl bg-emerald-800 px-3.5 text-xs font-bold text-white"
              >
                + Buat Baru
              </button>
            </div>

            {activeOrders.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-3">
                <p className="text-sm font-bold text-slate-800">Tidak ada pesanan berjalan</p>
                <p className="text-xs text-slate-500">
                  Buat pesanan Titip Beli, Joki Tugas, atau Bantu Kost sekarang.
                </p>
                <button
                  type="button"
                  onClick={() => openNewOrder('Titip Beli')}
                  className="min-h-[44px] rounded-xl bg-emerald-800 px-5 text-xs font-bold text-white"
                >
                  Buat Pesanan Sekarang
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {activeOrders.map((ord) => (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => setSelectedOrderId(ord.id)}
                    className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-left space-y-2.5 hover:border-emerald-700/40"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-emerald-800">
                        {ord.jenisLayanan} · <span className="font-mono-num text-slate-500">{ord.id}</span>
                      </span>
                      <StatusBadge status={ord.status} />
                    </div>
                    <p className="text-sm font-medium text-slate-900 line-clamp-2">
                      {ord.deskripsi}
                    </p>
                    <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
                      <span className="inline-flex items-center gap-1 truncate max-w-[60%]">
                        <MapPin className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                        <span className="truncate">{ord.lokasi}</span>
                      </span>
                      <span className="font-mono-num font-bold text-slate-900">
                        {formatDeadline(ord.deadline)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : tab === 'riwayat' ? (
          <div className="space-y-4">
            <h1 className="font-display text-lg font-extrabold text-slate-900">
              Riwayat Pesanan
            </h1>
            {historyOrders.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
                Belum ada riwayat pesanan selesai atau dibatalkan.
              </div>
            ) : (
              <div className="space-y-3">
                {historyOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-700">
                        {ord.jenisLayanan} · <span className="font-mono-num text-slate-500">{ord.id}</span>
                      </span>
                      <StatusBadge status={ord.status} />
                    </div>
                    <p className="text-sm text-slate-800 line-clamp-2">{ord.deskripsi}</p>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>{ord.lokasi}</span>
                      <span className="font-mono-num font-bold text-slate-900">
                        {formatRupiah(ord.budget + (ord.estimasiHargaBarang || 0))}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(ord.id)}
                        className="min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 hover:bg-slate-100"
                      >
                        Lihat Detail
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePesanLagi(ord)}
                        className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-emerald-800 text-xs font-bold text-white hover:bg-emerald-900"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Pesan Lagi</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Profil Tab */
          <div className="space-y-4">
            <h1 className="font-display text-lg font-extrabold text-slate-900">
              Profil Akun UNJ
            </h1>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-800 text-amber-300 font-display text-lg font-extrabold">
                  {activeCustomer.nama
                    .split(' ')
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join('')}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-display text-base font-bold text-slate-900">
                    {activeCustomer.nama}
                  </p>
                  <p className="truncate text-xs text-slate-500">{activeCustomer.email}</p>
                </div>
              </div>
              <div className="border-t border-slate-100 pt-3 space-y-1.5 text-xs text-slate-600">
                <p>
                  Fakultas: <strong className="text-slate-900">{activeCustomer.fakultas}</strong>
                </p>
                <p>
                  WhatsApp: <strong className="font-mono-num text-slate-900">{activeCustomer.nomorWA}</strong>
                </p>
              </div>
            </div>

            {/* Pilih Customer Demo Lain */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
              <p className="text-xs font-bold text-slate-700">
                Ganti Akun Customer (Data Dummy)
              </p>
              <div className="space-y-1.5">
                {state.users
                  .filter((u) => u.role === 'customer')
                  .map((cust) => (
                    <button
                      key={cust.id}
                      type="button"
                      onClick={() => {
                        setActiveCustomer(cust.id);
                        setSelectedOrderId(null);
                      }}
                      className={`flex w-full min-h-[44px] items-center justify-between rounded-xl border px-3 text-left text-xs transition ${
                        cust.id === activeCustomer.id
                          ? 'border-emerald-700 bg-emerald-50 font-bold text-emerald-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>{cust.nama}</span>
                      <span className="text-[11px] text-slate-500">
                        {cust.fakultas.match(/\(([^)]+)\)/)?.[1] || 'UNJ'}
                      </span>
                    </button>
                  ))}
              </div>
            </div>

            {/* Daftar Jadi Petugas */}
            <button
              type="button"
              onClick={onOpenPetugasRegister}
              className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-amber-400 px-4 text-sm font-extrabold text-emerald-950 hover:bg-amber-300"
            >
              <UserPlus className="h-4 w-4" />
              <span>Daftar Sebagai Petugas BABUNJ</span>
            </button>

            <button
              type="button"
              onClick={logout}
              className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              <LogOut className="h-4 w-4" />
              <span>Keluar ke Halaman Login</span>
            </button>
          </div>
        )}
      </main>

      {/* Bottom Navigation Customer */}
      <nav className="sticky bottom-0 z-30 grid grid-cols-4 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe">
        {[
          {id: 'beranda' as const, label: 'Beranda', Icon: Home},
          {id: 'pesanan' as const, label: 'Pesanan', Icon: Clock},
          {id: 'riwayat' as const, label: 'Riwayat', Icon: History},
          {id: 'profil' as const, label: 'Profil', Icon: UserIcon},
        ].map((item) => {
          const active = tab === item.id && !selectedOrder;
          const Icon = item.Icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedOrderId(null);
                setTab(item.id);
              }}
              className={`flex h-16 flex-col items-center justify-center gap-1 transition ${
                active ? 'text-emerald-800' : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[11px] font-semibold tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {formOpen && (
        <OrderFormModal
          initialLayanan={formInitialLayanan}
          prefill={prefillOrder}
          onClose={() => setFormOpen(false)}
          onCreated={(newId) => {
            setFormOpen(false);
            setTab('pesanan');
            setSelectedOrderId(newId);
          }}
        />
      )}
    </div>
  );
};
