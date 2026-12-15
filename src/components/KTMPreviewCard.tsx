import {BadgeCheck} from 'lucide-react';
import React from 'react';
import {Petugas} from '../types/babunj';

interface KTMPreviewCardProps {
  petugas?: Pick<Petugas, 'nama' | 'nim' | 'fakultas' | 'urlKTM'>;
  nama?: string;
  nim?: string;
  fakultas?: string;
  urlKTM?: string;
}

export const KTMPreviewCard: React.FC<KTMPreviewCardProps> = ({
  petugas,
  nama,
  nim,
  fakultas,
  urlKTM,
}) => {
  const displayNama = petugas?.nama || nama || 'Mahasiswa UNJ';
  const displayNim = petugas?.nim || nim || '1512622000';
  const displayFakultas = petugas?.fakultas || fakultas || 'Universitas Negeri Jakarta';
  const displayUrl = petugas?.urlKTM || urlKTM || '';

  if (displayUrl.startsWith('data:image/')) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
        <img
          src={displayUrl}
          alt={`KTM ${displayNama}`}
          referrerPolicy="no-referrer"
          className="h-44 w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-emerald-800/20 bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-950 p-4 text-white shadow-sm">
      <div className="flex items-center justify-between border-b border-emerald-700/60 pb-2.5">
        <div>
          <p className="text-[11px] font-semibold tracking-wide text-amber-300">
            UNIVERSITAS NEGERI JAKARTA
          </p>
          <p className="text-xs font-bold text-white">KARTU TANDA MAHASISWA</p>
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-400 text-emerald-950 font-display font-extrabold text-sm">
          UNJ
        </div>
      </div>

      <div className="mt-3.5 flex items-center gap-3.5">
        <div className="flex h-16 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-700/70 border border-emerald-500/40 text-lg font-bold text-amber-300">
          {displayNama
            .split(' ')
            .slice(0, 2)
            .map((w) => w[0])
            .join('')
            .toUpperCase()}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="truncate font-display text-sm font-bold text-white">{displayNama}</p>
          <p className="font-mono-num text-xs text-amber-300">NIM {displayNim}</p>
          <p className="truncate text-xs text-emerald-100/90">{displayFakultas}</p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between pt-2 border-t border-emerald-700/50 text-[11px] text-emerald-200">
        <span>Kampus A Rawamangun</span>
        <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
          <BadgeCheck className="h-3.5 w-3.5" />
          Terlampir
        </span>
      </div>
    </div>
  );
};
