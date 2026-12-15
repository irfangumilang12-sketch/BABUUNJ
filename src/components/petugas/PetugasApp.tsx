import {
  AlertCircle,
  CalendarClock,
  Camera,
  CheckCircle2,
  ClipboardList,
  Clock,
  History,
  Inbox,
  MapPin,
  Power,
  ShieldAlert,
  Star,
  User as UserIcon,
  Wallet,
  X,
  XCircle,
} from 'lucide-react';
import React, {useState} from 'react';
import {useBabunj} from '../../services/babunjStore';
import {AlasanPenolakanPreset, Pesanan} from '../../types/babunj';
import {formatDeadline, formatRupiah} from '../../utils/formatters';
import {BrandLogo} from '../BrandLogo';
import {ChatPanel} from '../ChatPanel';
import {KTMPreviewCard} from '../KTMPreviewCard';
import {PWAInstallButton} from '../PWAInstallButton';
import {StatusBadge} from '../StatusBadge';

type PetugasTab = 'masuk' | 'aktif' | 'riwayat' | 'akun';

const ALASAN_TOLAK_OPTIONS: AlasanPenolakanPreset[] = [
  'Deadline terlalu mepet',
  'Sedang tidak available',
  'Di luar kemampuan',
  'Lainnya',
];

export const PetugasApp: React.FC = () => {
  const {
    state,
    activePetugas,
    setActivePetugas,
    toggleOnlinePetugas,
    terimaPesanan,
    tolakPesanan,
    ubahStatusPesananPetugas,
    getCustomerById,
    getPesananMasukUntukPetugas,
    switchRole,
  } = useBabunj();

  const [tab, setTab] = useState<PetugasTab>('masuk');
  const [rejectTargetOrder, setRejectTargetOrder] = useState<Pesanan | null>(null);
  const [rejectReason, setRejectReason] = useState<AlasanPenolakanPreset>('Deadline terlalu mepet');
  const [rejectDetail, setRejectDetail] = useState('');

  // Complete proof modal
  const [proofTargetOrder, setProofTargetOrder] = useState<Pesanan | null>(null);
  const [proofImage, setProofImage] = useState<string>(
    '/src/assets/images/bukti_bantu_kost_1796746273073.jpg',
  );
  const [proofNote, setProofNote] = useState('');
  const [actionFeedback, setActionFeedback] = useState<string>('');

  const incomingOrders = getPesananMasukUntukPetugas(activePetugas.id);
  const myActiveOrders = state.pesananList.filter(
    (p) =>
      p.petugasId === activePetugas.id &&
      (p.status === 'Diterima' ||
        p.status === 'Sedang dikerjakan' ||
        p.status === 'Menunggu konfirmasi'),
  );
  const myHistoryOrders = state.pesananList.filter(
    (p) => p.petugasId === activePetugas.id && p.status === 'Selesai',
  );

  const totalPendapatan = myHistoryOrders.reduce((sum, p) => sum + p.budget, 0);

  const handleTerima = (ord: Pesanan) => {
    const res = terimaPesanan(ord.id, activePetugas.id);
    if (!res.ok) {
      setActionFeedback(res.error || 'Gagal menerima pesanan.');
      return;
    }
    setActionFeedback(`Pesanan ${ord.id} diterima! Silakan koordinasi lewat chat.`);
    setTab('aktif');
  };

  const handleSubmitTolak = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTargetOrder) return;
    if (rejectReason === 'Lainnya' && !rejectDetail.trim()) return;
    tolakPesanan(rejectTargetOrder.id, activePetugas.id, rejectReason, rejectDetail);
    setActionFeedback(`Pesanan ${rejectTargetOrder.id} ditolak & dialihkan ke petugas lain.`);
    setRejectTargetOrder(null);
    setRejectDetail('');
  };

  const handleUploadProofFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setProofImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitProof = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofTargetOrder) return;
    ubahStatusPesananPetugas(
      proofTargetOrder.id,
      'Menunggu konfirmasi',
      proofImage,
      proofNote.trim() || 'Tugas selesai dikerjakan sesuai pesanan.',
    );
    setActionFeedback(
      `Bukti selesai ${proofTargetOrder.id} dikirim ke customer untuk konfirmasi.`,
    );
    setProofTargetOrder(null);
    setProofNote('');
  };

  const isVerifiedActive =
    activePetugas.statusVerifikasi === 'Disetujui' && activePetugas.aktif;

  return (
    <div className="flex flex-col min-h-full bg-slate-50">
      {/* Sticky Top App Bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <BrandLogo size="sm" />
          <span className="text-xs font-bold text-slate-400">· Petugas</span>
        </div>

        <div className="flex items-center gap-2">
          <PWAInstallButton compact />
          {isVerifiedActive && (
            <button
              type="button"
              onClick={() => toggleOnlinePetugas(activePetugas.id)}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-bold transition whitespace-nowrap shrink-0 ${
                activePetugas.statusOnline
                  ? 'bg-emerald-800 text-amber-300'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              <Power className="h-3.5 w-3.5" />
              <span>{activePetugas.statusOnline ? 'Online' : 'Offline'}</span>
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 px-4 pt-4 pb-24 space-y-4">
        {/* Feedback banner */}
        {actionFeedback && (
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-900">
            <span>{actionFeedback}</span>
            <button
              type="button"
              onClick={() => setActionFeedback('')}
              aria-label="Tutup pesan"
              className="text-emerald-700 hover:text-emerald-950"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Verification / Deactivation Gate */}
        {activePetugas.statusVerifikasi === 'Menunggu verifikasi admin' ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <Clock className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
              <div>
                <h2 className="font-display text-sm font-bold text-amber-950">
                  Menunggu Verifikasi Admin
                </h2>
                <p className="mt-1 text-xs text-amber-900 leading-relaxed">
                  Data diri dan KTM Anda sedang diperiksa pengelola BABUNJ. Buka tab Admin untuk menyetujui akun ini secara langsung.
                </p>
              </div>
            </div>
            <KTMPreviewCard petugas={activePetugas} />
            <button
              type="button"
              onClick={() => switchRole('admin')}
              className="w-full min-h-[44px] rounded-xl bg-emerald-800 text-xs font-bold text-white hover:bg-emerald-900"
            >
              Verifikasi di Panel Admin
            </button>
          </div>
        ) : activePetugas.statusVerifikasi === 'Ditolak' ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2">
            <div className="flex items-start gap-2.5">
              <XCircle className="h-5 w-5 shrink-0 text-rose-700 mt-0.5" />
              <div>
                <h2 className="font-display text-sm font-bold text-rose-950">
                  Pendaftaran Petugas Ditolak
                </h2>
                <p className="mt-1 text-xs text-rose-900 leading-relaxed">
                  Alasan: {activePetugas.alasanPenolakanVerifikasi || 'Berkas KTM belum sesuai.'}
                </p>
              </div>
            </div>
          </div>
        ) : !activePetugas.aktif ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-2.5">
            <ShieldAlert className="h-5 w-5 shrink-0 text-rose-700 mt-0.5" />
            <div>
              <h2 className="font-display text-sm font-bold text-rose-950">
                Akun Petugas Dinonaktifkan
              </h2>
              <p className="mt-1 text-xs text-rose-900">
                Akun Anda dinonaktifkan sementara oleh Admin BABUNJ. Hubungi pengelola untuk aktivasi ulang.
              </p>
            </div>
          </div>
        ) : null}

        {/* Ringkasan Petugas (selalu terlihat di tab Masuk) */}
        {tab === 'masuk' && (
          <>
            <div className="rounded-3xl bg-emerald-950 p-4 text-white space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs text-emerald-200">Petugas Aktif</p>
                  <h1 className="truncate font-display text-base font-extrabold">
                    {activePetugas.nama}
                  </h1>
                </div>
                <div className="text-right shrink-0">
                  <div className="inline-flex items-center gap-1 font-mono-num text-sm font-bold text-amber-300">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span>
                      {activePetugas.ratingRataRata > 0
                        ? activePetugas.ratingRataRata.toFixed(1)
                        : 'Baru'}
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-200">
                    {activePetugas.totalTugasSelesai} tugas selesai
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border-t border-emerald-800/80 pt-3">
                <div>
                  <p className="text-[11px] text-emerald-200">Pendapatan Jasa</p>
                  <p className="font-mono-num text-sm font-bold text-white">
                    {formatRupiah(totalPendapatan)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-emerald-200">Status Terima Order</p>
                  <p className="text-xs font-bold text-amber-300">
                    {!isVerifiedActive
                      ? 'Belum Aktif'
                      : activePetugas.statusOnline
                        ? 'Online · Siap Terima'
                        : 'Offline'}
                  </p>
                </div>
              </div>
            </div>

            {/* Daftar Pesanan Masuk */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Pesanan Masuk ({incomingOrders.length})
                </h2>
                {isVerifiedActive && (
                  <button
                    type="button"
                    onClick={() => toggleOnlinePetugas(activePetugas.id)}
                    className="text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    {activePetugas.statusOnline ? 'Matikan Online' : 'Aktifkan Online'}
                  </button>
                )}
              </div>

              {!isVerifiedActive ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center text-xs text-slate-500">
                  Pesanan masuk hanya tersedia setelah akun disetujui & aktif oleh Admin.
                </div>
              ) : !activePetugas.statusOnline ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-3">
                  <p className="text-sm font-bold text-slate-800">Anda Sedang Offline</p>
                  <p className="text-xs text-slate-500">
                    Aktifkan status Online untuk menerima siaran pesanan terbaru dari mahasiswa UNJ.
                  </p>
                  <button
                    type="button"
                    onClick={() => toggleOnlinePetugas(activePetugas.id)}
                    className="min-h-[44px] rounded-xl bg-emerald-800 px-5 text-xs font-bold text-white hover:bg-emerald-900"
                  >
                    Aktifkan Status Online
                  </button>
                </div>
              ) : incomingOrders.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-1.5">
                  <p className="text-sm font-bold text-slate-800">
                    Belum ada pesanan masuk baru
                  </p>
                  <p className="text-xs text-slate-500">
                    Semua pesanan menunggu yang belum Anda tolak akan langsung tampil di sini.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {incomingOrders.map((ord) => {
                    const cust = getCustomerById(ord.customerId);
                    return (
                      <div
                        key={ord.id}
                        className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3"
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
                            <p className="mt-0.5 text-xs font-medium text-slate-500">
                              Pemesan: {cust?.nama || 'Mahasiswa UNJ'}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-[11px] text-slate-500">Upah Jasa</p>
                            <p className="font-mono-num text-base font-extrabold text-emerald-900">
                              {formatRupiah(ord.budget)}
                            </p>
                          </div>
                        </div>

                        <p className="text-sm text-slate-800 leading-relaxed">
                          {ord.deskripsi}
                        </p>

                        <div className="space-y-1 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                            <span>{ord.lokasi}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CalendarClock className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                            <span>
                              Deadline:{' '}
                              <strong className="font-mono-num text-slate-900">
                                {formatDeadline(ord.deadline)}
                              </strong>
                            </span>
                          </div>
                          {typeof ord.estimasiHargaBarang === 'number' && (
                            <div className="flex items-center gap-2">
                              <Wallet className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                              <span>
                                Est. belanja barang:{' '}
                                <strong className="font-mono-num text-slate-900">
                                  {formatRupiah(ord.estimasiHargaBarang)}
                                </strong>
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setRejectTargetOrder(ord);
                              setRejectReason('Deadline terlalu mepet');
                            }}
                            className="min-h-[46px] rounded-xl border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700 hover:bg-rose-100"
                          >
                            Tolak
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTerima(ord)}
                            className="min-h-[46px] rounded-xl bg-emerald-800 text-xs font-bold text-white hover:bg-emerald-900"
                          >
                            Terima Pesanan
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </>
        )}

        {/* Tab Pesanan Sedang Dikerjakan */}
        {tab === 'aktif' && (
          <div className="space-y-4">
            <h1 className="font-display text-lg font-extrabold text-slate-900">
              Sedang Dikerjakan ({myActiveOrders.length})
            </h1>

            {myActiveOrders.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-2">
                <p className="text-sm font-bold text-slate-800">
                  Belum ada pesanan yang sedang dikerjakan
                </p>
                <p className="text-xs text-slate-500">
                  Terima pesanan dari tab Masuk untuk mulai mengerjakan dan chat dengan customer.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {myActiveOrders.map((ord) => {
                  const cust = getCustomerById(ord.customerId);
                  return (
                    <div
                      key={ord.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 text-xs">
                            <span className="font-bold text-emerald-800">
                              {ord.jenisLayanan}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span className="font-mono-num text-slate-500">{ord.id}</span>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-600">
                            Customer: <strong>{cust?.nama || 'Mahasiswa UNJ'}</strong>
                          </p>
                        </div>
                        <StatusBadge status={ord.status} />
                      </div>

                      <p className="text-sm text-slate-800 leading-relaxed">{ord.deskripsi}</p>

                      <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                        <span className="truncate max-w-[60%]">{ord.lokasi}</span>
                        <span className="font-mono-num font-bold text-emerald-900">
                          Upah {formatRupiah(ord.budget)}
                        </span>
                      </div>

                      {/* Kontrol Perubahan Status */}
                      {ord.status === 'Diterima' && (
                        <button
                          type="button"
                          onClick={() => {
                            ubahStatusPesananPetugas(ord.id, 'Sedang dikerjakan');
                            setActionFeedback(
                              `Status ${ord.id} diubah menjadi Sedang dikerjakan.`,
                            );
                          }}
                          className="w-full min-h-[46px] rounded-xl bg-emerald-800 text-xs font-bold text-white hover:bg-emerald-900"
                        >
                          Mulai Kerjakan Sekarang
                        </button>
                      )}

                      {ord.status === 'Sedang dikerjakan' && (
                        <button
                          type="button"
                          onClick={() => {
                            setProofTargetOrder(ord);
                            setProofNote('');
                          }}
                          className="inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-amber-400 text-xs font-extrabold text-emerald-950 hover:bg-amber-300"
                        >
                          <Camera className="h-4 w-4" />
                          <span>Unggah Foto Bukti & Tandai Selesai</span>
                        </button>
                      )}

                      {ord.status === 'Menunggu konfirmasi' && (
                        <div className="rounded-xl border border-orange-200 bg-orange-50 p-3 text-xs text-orange-900 flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-orange-700" />
                          <span>
                            Bukti selesai sudah diunggah. Menunggu customer konfirmasi & bayar.
                          </span>
                        </div>
                      )}

                      <ChatPanel pesananId={ord.id} currentUserId={activePetugas.id} />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab Riwayat & Pendapatan */}
        {tab === 'riwayat' && (
          <div className="space-y-4">
            <h1 className="font-display text-lg font-extrabold text-slate-900">
              Riwayat & Pendapatan
            </h1>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Total Pendapatan</p>
                <p className="mt-1 font-mono-num text-lg font-extrabold text-emerald-900">
                  {formatRupiah(totalPendapatan)}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Rating Rata-rata</p>
                <div className="mt-1 flex items-center gap-1.5">
                  <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
                  <span className="font-mono-num text-lg font-extrabold text-slate-900">
                    {activePetugas.ratingRataRata > 0
                      ? activePetugas.ratingRataRata.toFixed(1)
                      : '-'}
                  </span>
                </div>
              </div>
            </div>

            {myHistoryOrders.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-xs text-slate-500">
                Belum ada tugas yang selesai untuk petugas ini.
              </div>
            ) : (
              <div className="space-y-2.5">
                {myHistoryOrders.map((ord) => {
                  const ulasan = state.ulasanList.find((u) => u.pesananId === ord.id);
                  return (
                    <div
                      key={ord.id}
                      className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-emerald-800">
                          {ord.jenisLayanan} · <span className="font-mono-num text-slate-500">{ord.id}</span>
                        </span>
                        <span className="font-mono-num text-xs font-extrabold text-slate-900">
                          +{formatRupiah(ord.budget)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700">{ord.deskripsi}</p>
                      {ulasan && (
                        <div className="rounded-xl bg-amber-50/70 p-2.5 text-xs text-amber-950 flex items-start gap-2">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500 shrink-0 mt-0.5" />
                          <span>
                            <strong>{ulasan.rating}/5</strong> — “{ulasan.komentar}”
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab Akun Petugas */}
        {tab === 'akun' && (
          <div className="space-y-4">
            <h1 className="font-display text-lg font-extrabold text-slate-900">
              Profil Petugas
            </h1>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
              <div>
                <p className="font-display text-base font-bold text-slate-900">
                  {activePetugas.nama}
                </p>
                <p className="text-xs text-slate-500">
                  {activePetugas.fakultas} · <span className="font-mono-num">NIM {activePetugas.nim}</span>
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="text-slate-600">Status Verifikasi</span>
                <span className="font-bold text-emerald-800">
                  {activePetugas.statusVerifikasi}
                </span>
              </div>
              <KTMPreviewCard petugas={activePetugas} />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
              <p className="text-xs font-bold text-slate-700">
                Ganti Akun Petugas (Untuk Uji Demo)
              </p>
              <div className="space-y-1.5">
                {state.petugasList.map((ptg) => (
                  <button
                    key={ptg.id}
                    type="button"
                    onClick={() => {
                      setActivePetugas(ptg.id);
                      setTab('masuk');
                    }}
                    className={`flex w-full min-h-[46px] items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                      ptg.id === activePetugas.id
                        ? 'border-emerald-700 bg-emerald-50 font-bold text-emerald-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate">{ptg.nama}</p>
                      <p className="text-[11px] font-normal text-slate-500">
                        {ptg.statusVerifikasi}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                        ptg.statusOnline
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {ptg.statusOnline ? 'Online' : 'Offline'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation Petugas */}
      <nav className="sticky bottom-0 z-30 grid grid-cols-4 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe">
        {[
          {id: 'masuk' as const, label: 'Masuk', Icon: Inbox, count: incomingOrders.length},
          {id: 'aktif' as const, label: 'Dikerjakan', Icon: ClipboardList, count: myActiveOrders.length},
          {id: 'riwayat' as const, label: 'Riwayat', Icon: History, count: 0},
          {id: 'akun' as const, label: 'Akun', Icon: UserIcon, count: 0},
        ].map((item) => {
          const active = tab === item.id;
          const Icon = item.Icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`relative flex h-16 flex-col items-center justify-center gap-1 transition ${
                active ? 'text-emerald-800' : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {item.count > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 font-mono-num text-[10px] font-extrabold text-emerald-950">
                    {item.count}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-semibold tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modal Alasan Penolakan Wajib */}
      {rejectTargetOrder && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs">
          <form
            onSubmit={handleSubmitTolak}
            className="w-full max-w-[430px] rounded-t-3xl sm:rounded-3xl bg-white p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-extrabold text-slate-900">
                  Alasan Menolak Pesanan
                </h3>
                <p className="text-xs text-slate-500">
                  {rejectTargetOrder.id} akan otomatis ditawarkan ke petugas online lainnya.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRejectTargetOrder(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              {ALASAN_TOLAK_OPTIONS.map((opt) => (
                <label
                  key={opt}
                  className={`flex min-h-[46px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 text-xs font-semibold transition ${
                    rejectReason === opt
                      ? 'border-rose-500 bg-rose-50 text-rose-950'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="alasanTolak"
                    checked={rejectReason === opt}
                    onChange={() => setRejectReason(opt)}
                    className="accent-rose-600"
                  />
                  <span>{opt}</span>
                </label>
              ))}
            </div>

            {rejectReason === 'Lainnya' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tulis Alasan Penolakan
                </label>
                <textarea
                  required
                  rows={2}
                  value={rejectDetail}
                  onChange={(e) => setRejectDetail(e.target.value)}
                  placeholder="Contoh: Lagi ujian praktikum di gedung sebelah"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-rose-500 focus:bg-white focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-2xl bg-rose-600 text-sm font-bold text-white hover:bg-rose-700"
            >
              Konfirmasi Tolak Pesanan
            </button>
          </form>
        </div>
      )}

      {/* Modal Unggah Foto Bukti Selesai */}
      {proofTargetOrder && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs">
          <form
            onSubmit={handleSubmitProof}
            className="w-full max-w-[430px] rounded-t-3xl sm:rounded-3xl bg-white p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-base font-extrabold text-slate-900">
                  Unggah Foto Bukti Selesai
                </h3>
                <p className="text-xs text-slate-500">
                  Pesanan {proofTargetOrder.id} · {proofTargetOrder.jenisLayanan}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProofTargetOrder(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
              <img
                src={proofImage}
                alt="Pratinjau foto bukti selesai"
                referrerPolicy="no-referrer"
                className="h-44 w-full object-cover"
              />
            </div>

            <label className="flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-700/50 bg-emerald-50 text-xs font-bold text-emerald-900 hover:bg-emerald-100">
              <Camera className="h-4 w-4" />
              <span>Ambil / Pilih Foto Bukti dari Perangkat</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadProofFile}
                className="hidden"
              />
            </label>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Catatan untuk Customer
              </label>
              <textarea
                rows={2}
                value={proofNote}
                onChange={(e) => setProofNote(e.target.value)}
                placeholder="Contoh: Pesanan sudah ditaruh di meja lobi sesuai permintaan ya."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-emerald-700 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" />
              <span>Setelah dikirim, status berubah menjadi Menunggu konfirmasi.</span>
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-2xl bg-emerald-800 text-sm font-bold text-white hover:bg-emerald-900"
            >
              Kirim Bukti & Tandai Selesai
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
