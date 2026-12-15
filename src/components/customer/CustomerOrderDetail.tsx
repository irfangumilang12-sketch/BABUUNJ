import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  CalendarClock,
  CheckCircle2,
  MapPin,
  Phone,
  QrCode,
  RefreshCw,
  Star,
  User as UserIcon,
  XCircle,
} from 'lucide-react';
import React, {useState} from 'react';
import {useBabunj} from '../../services/babunjStore';
import {MetodePembayaran, Pesanan} from '../../types/babunj';
import {formatDeadline, formatRupiah} from '../../utils/formatters';
import {ChatPanel} from '../ChatPanel';
import {StatusBadge} from '../StatusBadge';

interface CustomerOrderDetailProps {
  pesanan: Pesanan;
  onBack: () => void;
}

export const CustomerOrderDetail: React.FC<CustomerOrderDetailProps> = ({
  pesanan,
  onBack,
}) => {
  const {
    state,
    activeCustomer,
    getPetugasById,
    batalkanPesanan,
    perbaruiDanSiarkanUlang,
    konfirmasiBayarDanUlas,
  } = useBabunj();

  const petugas = pesanan.petugasId ? getPetugasById(pesanan.petugasId) : undefined;
  const payment = state.pembayaranList.find((p) => p.pesananId === pesanan.id);
  const review = state.ulasanList.find((u) => u.pesananId === pesanan.id);
  const rejections = state.penolakanList.filter((r) => r.pesananId === pesanan.id);

  // Edit & re-broadcast form state
  const [showEditForm, setShowEditForm] = useState(false);
  const [editDeadline, setEditDeadline] = useState(pesanan.deadline);
  const [editDeskripsi, setEditDeskripsi] = useState(pesanan.deskripsi);
  const [editLokasi, setEditLokasi] = useState(pesanan.lokasi);
  const [editBudget, setEditBudget] = useState(pesanan.budget);

  // Confirmation, payment & rating state
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [metodeBayar, setMetodeBayar] = useState<MetodePembayaran>('QRIS');
  const [rating, setRating] = useState(5);
  const [komentar, setKomentar] = useState('');

  const totalTagihan = pesanan.budget + (pesanan.estimasiHargaBarang || 0);

  const handleRebroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    perbaruiDanSiarkanUlang(pesanan.id, {
      deadline: editDeadline,
      deskripsi: editDeskripsi,
      lokasi: editLokasi,
      budget: Number(editBudget) || pesanan.budget,
    });
    setShowEditForm(false);
  };

  const handleConfirmFinish = (e: React.FormEvent) => {
    e.preventDefault();
    konfirmasiBayarDanUlas(pesanan.id, metodeBayar, rating, komentar);
    setShowCheckoutModal(false);
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Sticky sub-header */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali</span>
        </button>
        <span className="font-mono-num text-xs font-bold text-slate-500">
          {pesanan.id}
        </span>
      </div>

      {/* Ringkasan Pesanan */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-emerald-700">
              {pesanan.jenisLayanan}
            </p>
            <h2 className="mt-0.5 font-display text-base font-bold text-slate-900">
              Detail Pesanan
            </h2>
          </div>
          <StatusBadge status={pesanan.status} />
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">{pesanan.deskripsi}</p>

        <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>{pesanan.lokasi}</span>
          </div>
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              Deadline:{' '}
              <strong className="font-mono-num text-slate-900">
                {formatDeadline(pesanan.deadline)}
              </strong>
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
          <div className="space-y-0.5">
            <p className="text-slate-500">
              Upah jasa: <span className="font-mono-num font-semibold text-slate-800">{formatRupiah(pesanan.budget)}</span>
            </p>
            {typeof pesanan.estimasiHargaBarang === 'number' && (
              <p className="text-slate-500">
                Est. barang: <span className="font-mono-num font-semibold text-slate-800">{formatRupiah(pesanan.estimasiHargaBarang)}</span>
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="text-[11px] text-slate-500">Total</p>
            <p className="font-mono-num text-base font-extrabold text-emerald-900">
              {formatRupiah(totalTagihan)}
            </p>
          </div>
        </div>
      </div>

      {/* Alert jika semua petugas online menolak / tidak ada petugas online */}
      {pesanan.status === 'Menunggu petugas' && pesanan.semuaPetugasMenolak && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 space-y-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" />
            <div>
              <h3 className="font-display text-sm font-bold text-amber-950">
                Semua Petugas Online Berhalangan
              </h3>
              <p className="mt-1 text-xs text-amber-900 leading-relaxed">
                Belum ada petugas yang bisa mengambil pesanan ini
                {rejections.length > 0
                  ? ` (alasan terakhir: "${rejections[0].alasan}").`
                  : '.'}{' '}
                Anda bisa mengubah deadline/upah jasa agar disiarkan ulang, atau batalkan pesanan.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setShowEditForm(!showEditForm)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-3 text-xs font-bold text-white hover:bg-emerald-900"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Ubah & Siarkan Ulang</span>
            </button>
            <button
              type="button"
              onClick={() =>
                batalkanPesanan(
                  pesanan.id,
                  'Dibatalkan setelah semua petugas online berhalangan.',
                )
              }
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-rose-300 bg-white px-3 text-xs font-bold text-rose-700 hover:bg-rose-50"
            >
              <XCircle className="h-3.5 w-3.5" />
              <span>Batalkan Pesanan</span>
            </button>
          </div>

          {showEditForm && (
            <form
              onSubmit={handleRebroadcast}
              className="space-y-3 border-t border-amber-200 pt-3"
            >
              <div>
                <label className="block text-xs font-semibold text-amber-950 mb-1">
                  Perpanjang Deadline
                </label>
                <input
                  type="datetime-local"
                  required
                  value={editDeadline}
                  onChange={(e) => setEditDeadline(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-amber-300 bg-white px-3 text-xs font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-amber-950 mb-1">
                  Upah Jasa Baru (Rp)
                </label>
                <input
                  type="number"
                  min={5000}
                  step={1000}
                  value={editBudget}
                  onChange={(e) => setEditBudget(Number(e.target.value))}
                  className="w-full min-h-[42px] rounded-xl border border-amber-300 bg-white px-3 text-xs font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-amber-950 mb-1">
                  Lokasi & Catatan
                </label>
                <input
                  type="text"
                  value={editLokasi}
                  onChange={(e) => setEditLokasi(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-amber-300 bg-white px-3 text-xs mb-2"
                />
                <textarea
                  rows={2}
                  value={editDeskripsi}
                  onChange={(e) => setEditDeskripsi(e.target.value)}
                  className="w-full rounded-xl border border-amber-300 bg-white p-2.5 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-amber-400 text-xs font-extrabold text-emerald-950 hover:bg-amber-300"
              >
                Simpan & Siarkan Ulang Sekarang
              </button>
            </form>
          )}
        </div>
      )}

      {/* Tombol batal normal selama Menunggu petugas */}
      {pesanan.status === 'Menunggu petugas' && !pesanan.semuaPetugasMenolak && (
        <button
          type="button"
          onClick={() => batalkanPesanan(pesanan.id)}
          className="w-full min-h-[46px] rounded-2xl border border-rose-200 bg-rose-50 px-4 text-xs font-bold text-rose-700 hover:bg-rose-100"
        >
          Batalkan Pesanan Ini
        </button>
      )}

      {/* Info Petugas */}
      {petugas && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-800 text-amber-300 font-display font-bold">
              {petugas.nama
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0])
                .join('')}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">{petugas.nama}</p>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className="truncate">{petugas.fakultas.split('(')[0].trim()}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-0.5 font-mono-num font-semibold text-amber-600">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                  {petugas.ratingRataRata.toFixed(1)}
                </span>
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-1.5 text-xs font-mono-num font-medium text-slate-700 shrink-0">
            <Phone className="h-3.5 w-3.5 text-emerald-700" />
            {petugas.nomorWA}
          </span>
        </div>
      )}

      {/* Foto Bukti Selesai & Tombol Konfirmasi */}
      {(pesanan.status === 'Menunggu konfirmasi' || pesanan.status === 'Selesai') && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Bukti Pekerjaan Selesai
          </h3>
          {pesanan.fotoBuktiSelesai ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
              <img
                src={pesanan.fotoBuktiSelesai}
                alt={`Bukti selesai ${pesanan.id}`}
                referrerPolicy="no-referrer"
                className="h-48 w-full object-cover"
              />
            </div>
          ) : (
            <div className="flex h-28 items-center justify-center rounded-2xl bg-emerald-50 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Petugas menandai tugas selesai (lampiran via chat)
            </div>
          )}
          {pesanan.catatanBukti && (
            <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
              “{pesanan.catatanBukti}”
            </p>
          )}

          {pesanan.status === 'Menunggu konfirmasi' && (
            <button
              type="button"
              onClick={() => setShowCheckoutModal(true)}
              className="w-full min-h-[48px] rounded-2xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900"
            >
              Konfirmasi Selesai, Bayar & Beri Rating
            </button>
          )}
        </div>
      )}

      {/* Ringkasan Pembayaran & Ulasan jika Selesai */}
      {pesanan.status === 'Selesai' && (payment || review) && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-2.5">
          {payment && (
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-950">
                Pembayaran ({payment.metode})
              </span>
              <span className="font-mono-num font-bold text-emerald-800">
                {formatRupiah(payment.jumlah)} · {payment.status}
              </span>
            </div>
          )}
          {review && (
            <div className="border-t border-emerald-200/70 pt-2.5 space-y-1">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= review.rating
                        ? 'fill-amber-400 text-amber-500'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
                <span className="ml-1.5 font-mono-num text-xs font-bold text-emerald-950">
                  {review.rating}/5
                </span>
              </div>
              <p className="text-xs text-emerald-900">“{review.komentar}”</p>
            </div>
          )}
        </div>
      )}

      {/* Chat in-app */}
      {petugas && pesanan.status !== 'Dibatalkan' && (
        <ChatPanel
          pesananId={pesanan.id}
          currentUserId={activeCustomer.id}
          readOnly={pesanan.status === 'Selesai'}
        />
      )}

      {/* Timeline Status */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <h3 className="font-display text-sm font-bold text-slate-900 mb-3">
          Timeline Status Pesanan
        </h3>
        <div className="space-y-3">
          {pesanan.timeline.map((item, idx) => {
            const isLast = idx === pesanan.timeline.length - 1;
            return (
              <div key={`${item.status}-${idx}`} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <div
                    className={`mt-1 h-2.5 w-2.5 rounded-full ${
                      isLast ? 'bg-emerald-700' : 'bg-slate-300'
                    }`}
                  />
                  {!isLast && <div className="w-px flex-1 bg-slate-200 my-1" />}
                </div>
                <div className="pb-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-slate-900">{item.status}</span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="font-mono-num text-slate-500">{item.waktu}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                    {item.keterangan}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal Konfirmasi, Pembayaran & Rating */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs">
          <form
            onSubmit={handleConfirmFinish}
            className="w-full max-w-[430px] rounded-t-3xl sm:rounded-3xl bg-white p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-slate-900">
                Pembayaran & Ulasan
              </h3>
              <button
                type="button"
                onClick={() => setShowCheckoutModal(false)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Tutup
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 p-3.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Total Pembayaran</span>
              <span className="font-mono-num text-lg font-extrabold text-emerald-900">
                {formatRupiah(totalTagihan)}
              </span>
            </div>

            {/* Metode Bayar */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Pilih Metode Pembayaran (Simulasi)
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setMetodeBayar('QRIS')}
                  className={`flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border text-xs font-bold transition ${
                    metodeBayar === 'QRIS'
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <QrCode className="h-4 w-4 text-emerald-700" />
                  <span>QRIS</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMetodeBayar('Tunai')}
                  className={`flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border text-xs font-bold transition ${
                    metodeBayar === 'Tunai'
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <Banknote className="h-4 w-4 text-emerald-700" />
                  <span>Tunai</span>
                </button>
              </div>
            </div>

            {metodeBayar === 'QRIS' ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center space-y-2">
                <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-2xl border-2 border-dashed border-emerald-700/40 bg-emerald-50/40">
                  <QrCode className="h-20 w-20 text-emerald-900" />
                </div>
                <p className="text-xs font-semibold text-slate-800">
                  QRIS BABUNJ · UNJ Campus Pay
                </p>
                <p className="text-[11px] text-slate-500">
                  Simulasi QRIS — klik tombol Selesaikan di bawah setelah memindai.
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700 flex items-center gap-2.5">
                <UserIcon className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>Serahkan uang tunai langsung ke {petugas?.nama || 'petugas'} saat serah terima.</span>
              </div>
            )}

            {/* Rating */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Beri Rating Petugas
              </label>
              <div className="flex items-center justify-center gap-2 py-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`Beri ${star} bintang`}
                    className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-amber-50 transition"
                  >
                    <Star
                      className={`h-7 w-7 ${
                        star <= rating
                          ? 'fill-amber-400 text-amber-500'
                          : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Ulasan Singkat
              </label>
              <textarea
                rows={2}
                value={komentar}
                onChange={(e) => setKomentar(e.target.value)}
                placeholder="Contoh: Cepat banget dan ramah, terima kasih!"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-emerald-700 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-2xl bg-emerald-800 px-4 text-sm font-bold text-white hover:bg-emerald-900"
            >
              Selesaikan & Kirim Ulasan
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
