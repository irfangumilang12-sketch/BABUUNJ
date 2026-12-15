import {BookOpen, Home, MapPin, MoreHorizontal, ShoppingBag, X} from 'lucide-react';
import React, {useState} from 'react';
import {LOKASI_KAMPUS_UNJ} from '../../data/dummyData';
import {useBabunj} from '../../services/babunjStore';
import {JenisLayanan} from '../../types/babunj';
import {formatRupiah} from '../../utils/formatters';

interface OrderFormModalProps {
  initialLayanan?: JenisLayanan;
  prefill?: {
    jenisLayanan: JenisLayanan;
    deskripsi: string;
    lokasi: string;
    budget: number;
    estimasiHargaBarang?: number;
  };
  onClose: () => void;
  onCreated: (pesananId: string) => void;
}

const LAYANAN_OPTIONS: {
  value: JenisLayanan;
  label: string;
  desc: string;
  Icon: React.ComponentType<{className?: string}>;
}[] = [
  {value: 'Titip Beli', label: 'Titip Beli', desc: 'Makanan, kopi, fotokopi', Icon: ShoppingBag},
  {value: 'Joki Tugas', label: 'Joki Tugas', desc: 'Slide, sitasi, ketik', Icon: BookOpen},
  {value: 'Bantu Kost', label: 'Bantu Kost', desc: 'Beberes, angkat barang', Icon: Home},
  {value: 'Lainnya', label: 'Lainnya', desc: 'Antre, antar berkas', Icon: MoreHorizontal},
];

function defaultDeadlineValue(): string {
  const d = new Date(Date.now() + 2 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const OrderFormModal: React.FC<OrderFormModalProps> = ({
  initialLayanan = 'Titip Beli',
  prefill,
  onClose,
  onCreated,
}) => {
  const {buatPesanan, getOnlineApprovedPetugas} = useBabunj();
  const onlineCount = getOnlineApprovedPetugas().length;

  const isPresetLocation = (loc?: string) =>
    !loc || LOKASI_KAMPUS_UNJ.includes(loc);

  const [jenisLayanan, setJenisLayanan] = useState<JenisLayanan>(
    prefill?.jenisLayanan || initialLayanan,
  );
  const [deskripsi, setDeskripsi] = useState(prefill?.deskripsi || '');
  const [useCustomKost, setUseCustomKost] = useState(
    prefill ? !isPresetLocation(prefill.lokasi) : false,
  );
  const [lokasiPreset, setLokasiPreset] = useState(
    prefill && isPresetLocation(prefill.lokasi)
      ? prefill.lokasi
      : LOKASI_KAMPUS_UNJ[0],
  );
  const [lokasiCustom, setLokasiCustom] = useState(
    prefill && !isPresetLocation(prefill.lokasi) ? prefill.lokasi : '',
  );
  const [deadline, setDeadline] = useState(defaultDeadlineValue);
  const [budget, setBudget] = useState<number>(prefill?.budget || 15000);
  const [estimasiBarang, setEstimasiBarang] = useState<number>(
    prefill?.estimasiHargaBarang || 25000,
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalLokasi = useCustomKost ? lokasiCustom.trim() : lokasiPreset;
    if (!deskripsi.trim() || !finalLokasi) return;

    const created = buatPesanan({
      jenisLayanan,
      deskripsi: deskripsi.trim(),
      lokasi: finalLokasi,
      deadline,
      budget: Number(budget) || 10000,
      estimasiHargaBarang:
        jenisLayanan === 'Titip Beli' ? Number(estimasiBarang) || 0 : undefined,
    });
    onCreated(created.id);
  };

  const totalEstimasi =
    (Number(budget) || 0) +
    (jenisLayanan === 'Titip Beli' ? Number(estimasiBarang) || 0 : 0);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-[430px] flex-col rounded-t-3xl sm:rounded-3xl bg-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Buat Pesanan Baru
            </h2>
            <p className="text-xs text-slate-500">
              {onlineCount > 0
                ? `${onlineCount} petugas UNJ sedang online siap menerima`
                : 'Belum ada petugas online saat ini'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form pesanan"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Jenis Layanan */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Pilih Jenis Layanan
            </label>
            <div className="grid grid-cols-2 gap-2">
              {LAYANAN_OPTIONS.map((item) => {
                const active = jenisLayanan === item.value;
                const Icon = item.Icon;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setJenisLayanan(item.value)}
                    className={`flex min-h-[56px] items-center gap-2.5 rounded-2xl border p-3 text-left transition ${
                      active
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        active
                          ? 'bg-emerald-800 text-amber-300'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">{item.label}</p>
                      <p className="text-[11px] text-slate-500 truncate">{item.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Deskripsi */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Deskripsi Tugas / Pesanan
            </label>
            <textarea
              required
              rows={3}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder={
                jenisLayanan === 'Titip Beli'
                  ? 'Contoh: Titip beli Ayam Geprek Pak Gembus + Es Teh di Kantin FE, antar ke Gedung Dewi Sartika lt. 2'
                  : jenisLayanan === 'Joki Tugas'
                    ? 'Contoh: Rapikan margin dan daftar pustaka APA Style makalah 15 halaman'
                    : jenisLayanan === 'Bantu Kost'
                      ? 'Contoh: Sapu, pel kamar kost, dan angkat galon ke lantai 2'
                      : 'Jelaskan detail bantuan yang dibutuhkan...'
              }
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Lokasi */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700">
                Lokasi Kampus / Kost
              </label>
              <button
                type="button"
                onClick={() => setUseCustomKost(!useCustomKost)}
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                {useCustomKost ? 'Pilih titik kampus UNJ' : 'Ketik alamat kost'}
              </button>
            </div>

            {!useCustomKost ? (
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700" />
                <select
                  value={lokasiPreset}
                  onChange={(e) => setLokasiPreset(e.target.value)}
                  className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                >
                  {LOKASI_KAMPUS_UNJ.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <input
                type="text"
                required
                value={lokasiCustom}
                onChange={(e) => setLokasiCustom(e.target.value)}
                placeholder="Contoh: Kost Melati, Jl. Rawamangun Muka No. 12"
                className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
              />
            )}
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Deadline (Tanggal & Jam)
            </label>
            <input
              type="datetime-local"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-mono-num text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Budget & Estimasi Barang */}
          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Upah Jasa Petugas (Rp)
              </label>
              <input
                type="number"
                required
                min={5000}
                step={1000}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-mono-num font-semibold text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
              />
            </div>

            {jenisLayanan === 'Titip Beli' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Estimasi Harga Barang (Rp)
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  step={1000}
                  value={estimasiBarang}
                  onChange={(e) => setEstimasiBarang(Number(e.target.value))}
                  className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-mono-num font-semibold text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Petugas menalangi terlebih dahulu atau disesuaikan struk saat serah terima.
                </p>
              </div>
            )}
          </div>

          {/* Ringkasan */}
          <div className="rounded-2xl bg-emerald-950 p-4 text-white flex items-center justify-between">
            <div>
              <p className="text-xs text-emerald-200">Estimasi Total</p>
              <p className="font-mono-num text-lg font-bold text-amber-300">
                {formatRupiah(totalEstimasi)}
              </p>
            </div>
            <button
              type="submit"
              className="min-h-[46px] rounded-xl bg-amber-400 px-5 text-sm font-extrabold text-emerald-950 transition hover:bg-amber-300 active:scale-[0.98]"
            >
              Siarkan Pesanan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
