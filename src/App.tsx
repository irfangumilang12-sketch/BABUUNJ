import {RotateCcw, ShieldCheck, UserCheck, Wrench} from 'lucide-react';
import React, {useState} from 'react';
import {AdminApp} from './components/admin/AdminApp';
import {BrandLogo} from './components/BrandLogo';
import {CustomerApp} from './components/customer/CustomerApp';
import {LoginScreen} from './components/LoginScreen';
import {OfflineIndicator, PWAInstallButton} from './components/PWAInstallButton';
import {PetugasApp} from './components/petugas/PetugasApp';
import {SplashScreen} from './components/SplashScreen';
import {BabunjProvider, useBabunj} from './services/babunjStore';
import {UserRole} from './types/babunj';

const RoleSwitcherBar: React.FC<{
  currentRole: UserRole;
  onSelect: (role: UserRole) => void;
}> = ({currentRole, onSelect}) => {
  const roles: {id: UserRole; label: string; Icon: React.ComponentType<{className?: string}>}[] = [
    {id: 'customer', label: 'Customer', Icon: UserCheck},
    {id: 'petugas', label: 'Petugas', Icon: Wrench},
    {id: 'admin', label: 'Admin', Icon: ShieldCheck},
  ];

  return (
    <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-200/80 p-1">
      {roles.map((r) => {
        const active = currentRole === r.id;
        const Icon = r.Icon;
        return (
          <button
            key={r.id}
            type="button"
            onClick={() => onSelect(r.id)}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
              active
                ? 'bg-emerald-800 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" />
            <span>{r.label}</span>
          </button>
        );
      })}
    </div>
  );
};

const BabunjShell: React.FC = () => {
  const {state, switchRole, resetDemoData, getOnlineApprovedPetugas} = useBabunj();
  const [showSplash, setShowSplash] = useState(true);
  const [petugasRegisterOpen, setPetugasRegisterOpen] = useState(false);

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  if (!state.isAuthenticated || petugasRegisterOpen) {
    return (
      <>
        <OfflineIndicator />
        <LoginScreen
          initialMode={petugasRegisterOpen ? 'register-petugas' : 'login'}
          onBackToApp={
            petugasRegisterOpen ? () => setPetugasRegisterOpen(false) : undefined
          }
        />
      </>
    );
  }

  if (state.currentRole === 'admin') {
    return (
      <>
        <OfflineIndicator />
        <AdminApp />
      </>
    );
  }

  const onlineCount = getOnlineApprovedPetugas().length;

  return (
    <div className="min-h-screen bg-slate-100 lg:py-6 lg:px-8 flex items-start justify-center">
      <OfflineIndicator />

      <div className="w-full max-w-5xl flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8">
        {/* Desktop Control Panel (hanya tampil di desktop lg+) */}
        <aside className="hidden lg:flex w-80 shrink-0 flex-col gap-5 sticky top-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex items-center justify-between">
              <BrandLogo size="md" />
              <PWAInstallButton compact />
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Aplikasi jasa suruh mahasiswa Universitas Negeri Jakarta (Kampus Rawamangun). Coba seluruh alur tanpa login lewat pemilih peran di bawah.
            </p>

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-700">Pilih Peran Demo</p>
              <RoleSwitcherBar
                currentRole={state.currentRole}
                onSelect={switchRole}
              />
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Petugas Online</span>
                <span className="font-mono-num font-bold text-emerald-800">
                  {onlineCount} orang
                </span>
              </div>
              <div className="flex justify-between">
                <span>Total Pesanan</span>
                <span className="font-mono-num font-bold text-slate-900">
                  {state.pesananList.length} pesanan
                </span>
              </div>
              <div className="flex justify-between">
                <span>Pendaftar Baru</span>
                <span className="font-mono-num font-bold text-amber-700">
                  {
                    state.petugasList.filter(
                      (p) => p.statusVerifikasi === 'Menunggu verifikasi admin',
                    ).length
                  }{' '}
                  menunggu
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPetugasRegisterOpen(true)}
                className="min-h-[42px] rounded-xl bg-amber-400 px-3 text-xs font-extrabold text-emerald-950 hover:bg-amber-300"
              >
                Daftar Sebagai Petugas (Form KTM)
              </button>
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Data Dummy</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile-First PWA Frame (360px - 430px utama) */}
        <div className="w-full max-w-[430px] min-h-screen lg:min-h-[820px] lg:max-h-[860px] lg:rounded-[34px] bg-slate-50 lg:border lg:border-slate-300/80 lg:shadow-xl flex flex-col overflow-hidden">
          {/* Pemilih Peran Demo Khusus Mobile (non-sticky agar hemat ruang layar) */}
          <div className="lg:hidden bg-slate-100 border-b border-slate-200 px-3 py-2 flex items-center gap-2">
            <div className="flex-1">
              <RoleSwitcherBar
                currentRole={state.currentRole}
                onSelect={switchRole}
              />
            </div>
            <button
              type="button"
              onClick={resetDemoData}
              title="Reset data dummy"
              aria-label="Reset data dummy"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar">
            {state.currentRole === 'customer' ? (
              <CustomerApp
                onOpenPetugasRegister={() => setPetugasRegisterOpen(true)}
              />
            ) : (
              <PetugasApp />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <BabunjProvider>
      <BabunjShell />
    </BabunjProvider>
  );
}
