import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Search,
  Star,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import React, {useMemo, useState} from 'react';
import {useBabunj} from '../../services/babunjStore';
import {JenisLayanan, Petugas, StatusPesanan} from '../../types/babunj';
import {formatDeadline, formatRupiah} from '../../utils/formatters';
import {BrandLogo} from '../BrandLogo';
import {KTMPreviewCard} from '../KTMPreviewCard';
import {StatusBadge} from '../StatusBadge';

type AdminTab = 'ringkasan' | 'pesanan' | 'petugas' | 'laporan';

const STATUS_FILTERS: ('Semua' | StatusPesanan)[] = [
  'Semua',
  'Menunggu petugas',
  'Diterima',
  'Sedang dikerjakan',
  'Menunggu konfirmasi',
  'Selesai',
  'Dibatalkan',
];

export const AdminApp: React.FC = () => {
  const {
    state,
    activeAdmin,
    switchRole,
    verifikasiPetugas,
    toggleAktifPetugasAdmin,
    getCustomerById,
    getPetugasById,
    resetDemoData,
  } = useBabunj();

  const [tab, setTab] = useState<AdminTab>('ringkasan');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Order filter state
  const [statusFilter, setStatusFilter] = useState<'Semua' | StatusPesanan>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  // Rejection verification modal
  const [rejectApplicant, setRejectApplicant] = useState<Petugas | null>(null);
  const [rejectVerifReason, setRejectVerifReason] = useState('');
  const [previewKtmPetugas, setPreviewKtmPetugas] = useState<Petugas | null>(null);

  const metrics = useMemo(() => {
    const aktif = state.pesananList.filter(
      (p) => p.status !== 'Selesai' && p.status !== 'Dibatalkan',
    ).length;
    const selesai = state.pesananList.filter((p) => p.status === 'Selesai').length;
    const batal = state.pesananList.filter((p) => p.status === 'Dibatalkan').length;
    const petugasOnline = state.petugasList.filter(
      (p) => p.statusVerifikasi === 'Disetujui' && p.aktif && p.statusOnline,
    ).length;
    const pendingVerif = state.petugasList.filter(
      (p) => p.statusVerifikasi === 'Menunggu verifikasi admin',
    ).length;
    return {aktif, selesai, batal, petugasOnline, pendingVerif};
  }, [state.pesananList, state.petugasList]);

  const filteredOrders = useMemo(() => {
    return state.pesananList.filter((ord) => {
      if (statusFilter !== 'Semua' && ord.status !== statusFilter) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const custName = getCustomerById(ord.customerId)?.nama.toLowerCase() || '';
      return (
        ord.id.toLowerCase().includes(q) ||
        ord.deskripsi.toLowerCase().includes(q) ||
        ord.lokasi.toLowerCase().includes(q) ||
        custName.includes(q)
      );
    });
  }, [state.pesananList, statusFilter, searchQuery, getCustomerById]);

  const pendingPetugas = state.petugasList.filter(
    (p) => p.statusVerifikasi === 'Menunggu verifikasi admin',
  );
  const managedPetugas = state.petugasList.filter(
    (p) => p.statusVerifikasi !== 'Menunggu verifikasi admin',
  );

  // Reports calculations
  const rekapLayanan = useMemo(() => {
    const services: JenisLayanan[] = ['Titip Beli', 'Joki Tugas', 'Bantu Kost', 'Lainnya'];
    return services.map((layanan) => {
      const items = state.pesananList.filter((p) => p.jenisLayanan === layanan);
      const selesaiCount = items.filter((p) => p.status === 'Selesai').length;
      const totalNilai = items
        .filter((p) => p.status === 'Selesai')
        .reduce((sum, p) => sum + p.budget + (p.estimasiHargaBarang || 0), 0);
      return {layanan, total: items.length, selesai: selesaiCount, totalNilai};
    });
  }, [state.pesananList]);

  const rekapPenolakan = useMemo(() => {
    const counts = new Map<string, number>();
    state.penolakanList.forEach((r) => {
      counts.set(r.alasan, (counts.get(r.alasan) || 0) + 1);
    });
    return [...counts.entries()]
      .map(([alasan, jumlah]) => ({alasan, jumlah}))
      .sort((a, b) => b.jumlah - a.jumlah);
  }, [state.penolakanList]);

  const ratingPetugasList = useMemo(() => {
    return state.petugasList
      .filter((p) => p.statusVerifikasi === 'Disetujui')
      .slice()
      .sort((a, b) => b.ratingRataRata - a.ratingRataRata);
  }, [state.petugasList]);

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectApplicant) return;
    verifikasiPetugas(rejectApplicant.id, 'Ditolak', rejectVerifReason);
    setRejectApplicant(null);
    setRejectVerifReason('');
  };

  const navItems = [
    {id: 'ringkasan' as const, label: 'Ringkasan', Icon: LayoutDashboard, badge: 0},
    {id: 'pesanan' as const, label: 'Pantau Pesanan', Icon: ClipboardList, badge: 0},
    {
      id: 'petugas' as const,
      label: 'Kelola Petugas',
      Icon: Users,
      badge: metrics.pendingVerif,
    },
    {id: 'laporan' as const, label: 'Laporan', Icon: BarChart3, badge: 0},
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col bg-emerald-950 text-white">
      <div className="flex h-16 items-center justify-between border-b border-emerald-900 px-5">
        <BrandLogo variant="dark" size="sm" />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-emerald-200 hover:bg-emerald-900"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pt-5 pb-2">
        <p className="px-2 text-[11px] font-semibold text-emerald-300/80">
          Panel Pengelola UNJ
        </p>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {navItems.map((item) => {
          const active = tab === item.id;
          const Icon = item.Icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setSidebarOpen(false);
              }}
              className={`flex w-full min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-semibold transition ${
                active
                  ? 'bg-amber-400 text-emerald-950'
                  : 'text-emerald-100 hover:bg-emerald-900/70'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.badge > 0 && (
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono-num text-[11px] font-bold ${
                    active
                      ? 'bg-emerald-950 text-amber-300'
                      : 'bg-amber-400 text-emerald-950'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-emerald-900 p-4 space-y-2">
        <p className="text-[11px] font-semibold text-emerald-300/80">
          Pindah Tampilan Demo
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => switchRole('customer')}
            className="min-h-[38px] rounded-lg bg-emerald-900 px-2.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-800"
          >
            Customer
          </button>
          <button
            type="button"
            onClick={() => switchRole('petugas')}
            className="min-h-[38px] rounded-lg bg-emerald-900 px-2.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-800"
          >
            Petugas
          </button>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="flex w-full min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-emerald-800 text-xs font-medium text-emerald-200 hover:bg-emerald-900"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Data Dummy</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-slate-200">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw] h-full">{SidebarContent}</div>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu admin"
              className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline">Admin BABUNJ</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <h1 className="truncate font-display font-bold text-slate-900">
                {navItems.find((n) => n.id === tab)?.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs font-medium text-slate-500">
              {activeAdmin.nama}
            </span>
            <button
              type="button"
              onClick={() => switchRole('customer')}
              className="min-h-[40px] rounded-xl bg-emerald-800 px-3.5 text-xs font-bold text-white hover:bg-emerald-900 whitespace-nowrap shrink-0"
            >
              Lihat Aplikasi Mobile
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto space-y-6">
          {tab === 'ringkasan' && (
            <>
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-medium text-slate-500">Pesanan Aktif</p>
                  <p className="mt-2 font-mono-num text-3xl font-extrabold text-emerald-900">
                    {metrics.aktif}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Menunggu s/d Konfirmasi</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-medium text-slate-500">Pesanan Selesai</p>
                  <p className="mt-2 font-mono-num text-3xl font-extrabold text-slate-900">
                    {metrics.selesai}
                  </p>
                  <p className="mt-1 text-xs text-emerald-700">Lunas & terulas</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-medium text-slate-500">Pesanan Batal</p>
                  <p className="mt-2 font-mono-num text-3xl font-extrabold text-rose-700">
                    {metrics.batal}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Dibatalkan customer</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-medium text-slate-500">Petugas Online</p>
                  <p className="mt-2 font-mono-num text-3xl font-extrabold text-amber-600">
                    {metrics.petugasOnline}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Dari {managedPetugas.filter((p) => p.statusVerifikasi === 'Disetujui').length} terverifikasi
                  </p>
                </div>
              </div>

              {/* Antrean Verifikasi & Pesanan Terbaru */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Menunggu Verifikasi KTM ({pendingPetugas.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setTab('petugas')}
                      className="text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      Kelola semua
                    </button>
                  </div>

                  {pendingPetugas.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">
                      Semua pendaftar petugas sudah diverifikasi.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {pendingPetugas.map((ptg) => (
                        <div
                          key={ptg.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm font-bold text-slate-900">{ptg.nama}</p>
                            <p className="text-xs text-slate-500">
                              <span className="font-mono-num">{ptg.nim}</span> · {ptg.fakultas}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setPreviewKtmPetugas(ptg)}
                              className="min-h-[36px] rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              Cek KTM
                            </button>
                            <button
                              type="button"
                              onClick={() => verifikasiPetugas(ptg.id, 'Disetujui')}
                              className="min-h-[36px] rounded-lg bg-emerald-800 px-3 text-xs font-bold text-white hover:bg-emerald-900"
                            >
                              Setujui
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-slate-900">
                      Pesanan Terbaru
                    </h2>
                    <button
                      type="button"
                      onClick={() => setTab('pesanan')}
                      className="text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      Pantau semua
                    </button>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {state.pesananList.slice(0, 4).map((ord) => (
                      <div
                        key={ord.id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900">
                            <span className="font-mono-num">{ord.id}</span> · {ord.jenisLayanan}
                          </p>
                          <p className="truncate text-xs text-slate-500">{ord.lokasi}</p>
                        </div>
                        <StatusBadge status={ord.status} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'pesanan' && (
            <div className="space-y-4">
              {/* Filter & Search Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  {STATUS_FILTERS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`min-h-[38px] rounded-xl px-3 text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                        statusFilter === st
                          ? 'bg-emerald-800 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-64 shrink-0">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari ID, lokasi, atau nama..."
                    className="w-full min-h-[40px] rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs focus:border-emerald-700 focus:outline-none"
                  />
                </div>
              </div>

              {/* Orders Table */}
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-bold">ID Pesanan</th>
                      <th className="px-4 py-3 font-bold">Layanan</th>
                      <th className="px-4 py-3 font-bold">Customer</th>
                      <th className="px-4 py-3 font-bold">Petugas</th>
                      <th className="px-4 py-3 font-bold">Lokasi</th>
                      <th className="px-4 py-3 font-bold">Deadline</th>
                      <th className="px-4 py-3 font-bold text-right">Total</th>
                      <th className="px-4 py-3 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                          Tidak ada pesanan yang cocok dengan filter ini.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((ord) => {
                        const cust = getCustomerById(ord.customerId);
                        const ptg = ord.petugasId ? getPetugasById(ord.petugasId) : undefined;
                        return (
                          <tr key={ord.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3 font-mono-num font-bold text-slate-900 whitespace-nowrap">
                              {ord.id}
                            </td>
                            <td className="px-4 py-3 font-semibold text-emerald-800 whitespace-nowrap">
                              {ord.jenisLayanan}
                            </td>
                            <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                              {cust?.nama || '-'}
                            </td>
                            <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                              {ptg?.nama || 'Belum diambil'}
                            </td>
                            <td className="px-4 py-3 text-slate-600 max-w-[200px] truncate">
                              {ord.lokasi}
                            </td>
                            <td className="px-4 py-3 font-mono-num text-slate-600 whitespace-nowrap">
                              {formatDeadline(ord.deadline)}
                            </td>
                            <td className="px-4 py-3 font-mono-num font-bold text-slate-900 text-right whitespace-nowrap">
                              {formatRupiah(ord.budget + (ord.estimasiHargaBarang || 0))}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <StatusBadge status={ord.status} />
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'petugas' && (
            <div className="space-y-6">
              {/* Pendaftar Menunggu Verifikasi */}
              <section className="space-y-3">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Pendaftar Menunggu Verifikasi ({pendingPetugas.length})
                </h2>

                {pendingPetugas.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
                    Tidak ada pendaftar petugas baru yang menunggu verifikasi.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pendingPetugas.map((ptg) => (
                      <div
                        key={ptg.id}
                        className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-display text-sm font-bold text-slate-900">
                              {ptg.nama}
                            </h3>
                            <p className="text-xs text-slate-500">
                              {ptg.email} · WA <span className="font-mono-num">{ptg.nomorWA}</span>
                            </p>
                          </div>
                          <span className="rounded-lg bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                            Menunggu
                          </span>
                        </div>

                        <KTMPreviewCard petugas={ptg} />

                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setRejectApplicant(ptg);
                              setRejectVerifReason('');
                            }}
                            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700 hover:bg-rose-100"
                          >
                            <XCircle className="h-4 w-4" />
                            <span>Tolak</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => verifikasiPetugas(ptg.id, 'Disetujui')}
                            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-emerald-800 text-xs font-bold text-white hover:bg-emerald-900"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Setujui</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Daftar Petugas Terdaftar */}
              <section className="space-y-3">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Daftar Petugas Terverifikasi & Riwayat Pendaftaran
                </h2>

                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-bold">Nama & NIM</th>
                        <th className="px-4 py-3 font-bold">Fakultas</th>
                        <th className="px-4 py-3 font-bold">Status Verifikasi</th>
                        <th className="px-4 py-3 font-bold">Status Kerja</th>
                        <th className="px-4 py-3 font-bold text-right">Rating</th>
                        <th className="px-4 py-3 font-bold text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {managedPetugas.map((ptg) => (
                        <tr key={ptg.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3">
                            <p className="font-bold text-slate-900">{ptg.nama}</p>
                            <p className="font-mono-num text-[11px] text-slate-500">
                              {ptg.nim}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{ptg.fakultas}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 font-semibold ${
                                ptg.statusVerifikasi === 'Disetujui'
                                  ? 'bg-emerald-50 text-emerald-800'
                                  : 'bg-rose-50 text-rose-800'
                              }`}
                            >
                              {ptg.statusVerifikasi === 'Disetujui' ? (
                                <UserCheck className="h-3.5 w-3.5" />
                              ) : (
                                <XCircle className="h-3.5 w-3.5" />
                              )}
                              {ptg.statusVerifikasi}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {!ptg.aktif ? (
                              <span className="text-rose-700 font-semibold">Nonaktif</span>
                            ) : ptg.statusOnline ? (
                              <span className="text-emerald-700 font-semibold">Online</span>
                            ) : (
                              <span className="text-slate-500">Offline</span>
                            )}
                          </td>
                          <td className="px-4 py-3 font-mono-num font-bold text-slate-900 text-right">
                            {ptg.ratingRataRata > 0 ? ptg.ratingRataRata.toFixed(1) : '-'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {ptg.statusVerifikasi === 'Disetujui' && (
                              <button
                                type="button"
                                onClick={() => toggleAktifPetugasAdmin(ptg.id)}
                                className={`min-h-[36px] rounded-lg px-3 text-xs font-bold transition ${
                                  ptg.aktif
                                    ? 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                                    : 'bg-emerald-800 text-white hover:bg-emerald-900'
                                }`}
                              >
                                {ptg.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {tab === 'laporan' && (
            <div className="space-y-6">
              {/* Rekap per Layanan */}
              <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                <h2 className="font-display text-base font-bold text-slate-900">
                  Rekap Pesanan per Layanan
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="py-2.5 pr-4 font-bold">Jenis Layanan</th>
                        <th className="py-2.5 px-4 font-bold text-right">Total Order</th>
                        <th className="py-2.5 px-4 font-bold text-right">Selesai</th>
                        <th className="py-2.5 pl-4 font-bold text-right">Nilai Transaksi Selesai</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {rekapLayanan.map((row) => (
                        <tr key={row.layanan}>
                          <td className="py-3 pr-4 font-bold text-slate-900">{row.layanan}</td>
                          <td className="py-3 px-4 font-mono-num text-right text-slate-700">
                            {row.total}
                          </td>
                          <td className="py-3 px-4 font-mono-num text-right text-emerald-700 font-semibold">
                            {row.selesai}
                          </td>
                          <td className="py-3 pl-4 font-mono-num text-right font-bold text-slate-900">
                            {formatRupiah(row.totalNilai)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Rating Petugas */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Peringkat Rating Petugas
                  </h2>
                  <div className="divide-y divide-slate-100">
                    {ratingPetugasList.map((ptg, i) => (
                      <div
                        key={ptg.id}
                        className="py-3 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono-num font-bold text-slate-400 w-5">
                            0{i + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-bold text-slate-900">{ptg.nama}</p>
                            <p className="text-[11px] text-slate-500">
                              {ptg.totalTugasSelesai} tugas selesai
                            </p>
                          </div>
                        </div>
                        <div className="inline-flex items-center gap-1 font-mono-num font-bold text-amber-600 shrink-0">
                          <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                          <span>
                            {ptg.ratingRataRata > 0 ? ptg.ratingRataRata.toFixed(1) : '-'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Alasan Penolakan Terbanyak */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Alasan Penolakan Terbanyak
                  </h2>
                  {rekapPenolakan.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">
                      Belum ada catatan penolakan pesanan.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {rekapPenolakan.map((item) => {
                        const max = rekapPenolakan[0]?.jumlah || 1;
                        const pct = Math.round((item.jumlah / max) * 100);
                        return (
                          <div key={item.alasan} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-slate-800">
                                {item.alasan}
                              </span>
                              <span className="font-mono-num font-bold text-rose-700">
                                {item.jumlah} kali
                              </span>
                            </div>
                            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-rose-500"
                                style={{width: `${pct}%`}}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modal Tolak Verifikasi Petugas */}
      {rejectApplicant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleRejectSubmit}
            className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 shadow-2xl"
          >
            <h3 className="font-display text-lg font-extrabold text-slate-900">
              Tolak Pendaftaran Petugas
            </h3>
            <p className="text-xs text-slate-600">
              Pendaftar: <strong>{rejectApplicant.nama}</strong> ({rejectApplicant.nim}).
              Alasan ini akan dikirim sebagai notifikasi ke pendaftar.
            </p>
            <textarea
              required
              rows={3}
              value={rejectVerifReason}
              onChange={(e) => setRejectVerifReason(e.target.value)}
              placeholder="Contoh: Foto KTM buram, mohon unggah ulang foto KTM yang terlihat jelas NIM-nya."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-rose-500 focus:bg-white focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setRejectApplicant(null)}
                className="min-h-[44px] rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[44px] rounded-xl bg-rose-600 text-xs font-bold text-white hover:bg-rose-700"
              >
                Kirim Penolakan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Preview KTM */}
      {previewKtmPetugas && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-900">
                Pratinjau KTM Pendaftar
              </h3>
              <button
                type="button"
                onClick={() => setPreviewKtmPetugas(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <KTMPreviewCard petugas={previewKtmPetugas} />
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const target = previewKtmPetugas;
                  setPreviewKtmPetugas(null);
                  setRejectApplicant(target);
                }}
                className="min-h-[44px] rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700"
              >
                Tolak
              </button>
              <button
                type="button"
                onClick={() => {
                  verifikasiPetugas(previewKtmPetugas.id, 'Disetujui');
                  setPreviewKtmPetugas(null);
                }}
                className="min-h-[44px] rounded-xl bg-emerald-800 text-xs font-bold text-white"
              >
                Setujui Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
