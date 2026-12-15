import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Upload,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import React, {useState} from 'react';
import {FAKULTAS_UNJ} from '../data/dummyData';
import {useBabunj} from '../services/babunjStore';
import {BrandLogo} from './BrandLogo';
import {KTMPreviewCard} from './KTMPreviewCard';
import {PWAInstallButton} from './PWAInstallButton';

interface LoginScreenProps {
  initialMode?: 'login' | 'register-petugas';
  onBackToApp?: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  initialMode = 'login',
  onBackToApp,
}) => {
  const {loginWithUNJ, daftarSebagaiPetugas, switchRole} = useBabunj();
  const [mode, setMode] = useState<'login' | 'register-petugas'>(initialMode);

  // Login customer state
  const [nama, setNama] = useState('Nabila Putri Maharani');
  const [email, setEmail] = useState('nabila.putri@mhs.unj.ac.id');
  const [fakultas, setFakultas] = useState(FAKULTAS_UNJ[0]);
  const [nomorWA, setNomorWA] = useState('081289004411');
  const [loginError, setLoginError] = useState('');

  // Register petugas state
  const [ptgNama, setPtgNama] = useState('');
  const [ptgEmail, setPtgEmail] = useState('');
  const [ptgNim, setPtgNim] = useState('');
  const [ptgFakultas, setPtgFakultas] = useState(FAKULTAS_UNJ[1]);
  const [ptgWA, setPtgWA] = useState('');
  const [ptgKTM, setPtgKTM] = useState('');
  const [ptgError, setPtgError] = useState('');
  const [ptgSuccess, setPtgSuccess] = useState(false);

  const handleCustomerLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const res = loginWithUNJ(nama, email, fakultas, nomorWA);
    if (!res.ok) {
      setLoginError(res.error || 'Gagal masuk.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPtgKTM(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRegisterPetugas = (e: React.FormEvent) => {
    e.preventDefault();
    setPtgError('');
    const res = daftarSebagaiPetugas({
      nama: ptgNama,
      email: ptgEmail,
      nim: ptgNim,
      fakultas: ptgFakultas,
      nomorWA: ptgWA,
      urlKTM: ptgKTM || `ktm-preview://${ptgNim}`,
    });
    if (!res.ok) {
      setPtgError(res.error || 'Pendaftaran gagal.');
      return;
    }
    setPtgSuccess(true);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center sm:p-6">
      <div className="w-full max-w-[430px] min-h-screen sm:min-h-[820px] sm:rounded-[32px] bg-white sm:shadow-xl sm:border sm:border-slate-200 flex flex-col overflow-hidden">
        {/* Header hijau UNJ */}
        <div className="bg-emerald-950 px-5 pt-6 pb-7 text-white">
          <div className="flex items-center justify-between">
            {onBackToApp ? (
              <button
                type="button"
                onClick={onBackToApp}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-900/70 px-3 text-xs font-semibold text-emerald-100 hover:bg-emerald-900"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Kembali</span>
              </button>
            ) : (
              <BrandLogo variant="dark" size="md" />
            )}
            <PWAInstallButton compact />
          </div>

          <div className="mt-5">
            {onBackToApp && (
              <div className="mb-3">
                <BrandLogo variant="dark" size="md" />
              </div>
            )}
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white">
              {mode === 'login'
                ? 'Masuk dengan Akun UNJ'
                : 'Daftar Jadi Petugas BABUNJ'}
            </h1>
            <p className="mt-1.5 text-sm text-emerald-100/85 leading-relaxed">
              {mode === 'login'
                ? 'Titip beli, joki tugas, dan beberes kost khusus sivitas kampus UNJ Rawamangun.'
                : 'Dapatkan penghasilan tambahan di sela kuliah dengan membantu teman satu kampus.'}
            </p>
          </div>
        </div>

        {/* Mode Tabs */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setPtgSuccess(false);
              }}
              className={`min-h-[44px] rounded-xl text-xs font-bold transition ${
                mode === 'login'
                  ? 'bg-white text-emerald-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Masuk / Daftar Customer
            </button>
            <button
              type="button"
              onClick={() => setMode('register-petugas')}
              className={`min-h-[44px] rounded-xl text-xs font-bold transition ${
                mode === 'register-petugas'
                  ? 'bg-white text-emerald-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Daftar Sebagai Petugas
            </button>
          </div>
        </div>

        <div className="flex-1 px-5 py-5 space-y-5 overflow-y-auto">
          {mode === 'login' ? (
            <>
              <form onSubmit={handleCustomerLogin} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Contoh: Nabila Putri"
                    className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Resmi UNJ
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@mhs.unj.ac.id"
                    className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    Wajib akhiran @mhs.unj.ac.id atau @unj.ac.id
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Fakultas
                    </label>
                    <select
                      value={fakultas}
                      onChange={(e) => setFakultas(e.target.value)}
                      className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                    >
                      {FAKULTAS_UNJ.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nomor WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      value={nomorWA}
                      onChange={(e) => setNomorWA(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 focus:border-emerald-700 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {loginError && (
                  <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{loginError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-2xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900 active:scale-[0.99]"
                >
                  Masuk ke BABUNJ
                </button>
              </form>

              {/* Mode Demo Cepat */}
              <div className="border-t border-slate-200 pt-4">
                <p className="text-xs font-semibold text-slate-500 mb-2.5">
                  Akses Demo Instan (Tanpa Login)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => switchRole('customer')}
                    className="flex min-h-[44px] flex-col items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 px-2 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                  >
                    <UserCheck className="h-4 w-4 mb-1 text-emerald-700" />
                    <span>Customer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchRole('petugas')}
                    className="flex min-h-[44px] flex-col items-center justify-center rounded-xl border border-amber-200 bg-amber-50 px-2 py-2 text-xs font-bold text-amber-900 hover:bg-amber-100"
                  >
                    <UserPlus className="h-4 w-4 mb-1 text-amber-700" />
                    <span>Petugas</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchRole('admin')}
                    className="flex min-h-[44px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-2 py-2 text-xs font-bold text-slate-800 hover:bg-slate-200"
                  >
                    <ShieldCheck className="h-4 w-4 mb-1 text-slate-700" />
                    <span>Admin</span>
                  </button>
                </div>
              </div>
            </>
          ) : ptgSuccess ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-800 text-amber-300">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="font-display text-lg font-bold text-emerald-950">
                Pendaftaran Terkirim
              </h2>
              <p className="text-sm text-emerald-900/80 leading-relaxed">
                Status akun Anda saat ini{' '}
                <strong className="font-semibold">Menunggu verifikasi admin</strong>.
                Cek panel Admin untuk menyetujui pendaftaran ini secara langsung.
              </p>
              <div className="pt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => switchRole('petugas')}
                  className="min-h-[44px] rounded-xl bg-emerald-800 px-3 text-xs font-bold text-white hover:bg-emerald-900"
                >
                  Lihat Akun Petugas
                </button>
                <button
                  type="button"
                  onClick={() => switchRole('admin')}
                  className="min-h-[44px] rounded-xl border border-emerald-300 bg-white px-3 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                >
                  Buka Panel Admin
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleRegisterPetugas} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Lengkap Sesuai KTM
                </label>
                <input
                  type="text"
                  required
                  value={ptgNama}
                  onChange={(e) => setPtgNama(e.target.value)}
                  placeholder="Contoh: Bagus Pratama"
                  className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm focus:border-emerald-700 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    NIM UNJ
                  </label>
                  <input
                    type="text"
                    required
                    value={ptgNim}
                    onChange={(e) => setPtgNim(e.target.value)}
                    placeholder="1512622099"
                    className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-mono-num focus:border-emerald-700 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Nomor WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    value={ptgWA}
                    onChange={(e) => setPtgWA(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-700 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email UNJ
                </label>
                <input
                  type="email"
                  required
                  value={ptgEmail}
                  onChange={(e) => setPtgEmail(e.target.value)}
                  placeholder="nama@mhs.unj.ac.id"
                  className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm focus:border-emerald-700 focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Fakultas
                </label>
                <select
                  value={ptgFakultas}
                  onChange={(e) => setPtgFakultas(e.target.value)}
                  className="w-full min-h-[46px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm focus:border-emerald-700 focus:bg-white focus:outline-none"
                >
                  {FAKULTAS_UNJ.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Unggah Foto KTM UNJ
                </label>
                <label className="flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-700/40 bg-emerald-50/50 px-4 py-3 text-xs font-semibold text-emerald-900 hover:bg-emerald-50">
                  <Upload className="h-4 w-4 text-emerald-700" />
                  <span>{ptgKTM ? 'Ganti Foto KTM' : 'Pilih Foto KTM (atau pakai pratinjau otomatis)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              {(ptgNama || ptgNim) && (
                <KTMPreviewCard
                  nama={ptgNama || 'Calon Petugas'}
                  nim={ptgNim || '1512622099'}
                  fakultas={ptgFakultas}
                  urlKTM={ptgKTM}
                />
              )}

              {ptgError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{ptgError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-2xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900"
              >
                Kirim Pendaftaran Petugas
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
