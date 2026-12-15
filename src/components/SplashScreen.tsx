import React, {useEffect} from 'react';
import {BrandLogo} from './BrandLogo';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({onFinish}) => {
  useEffect(() => {
    const timer = window.setTimeout(onFinish, 1000);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  return (
    <div
      onClick={onFinish}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-emerald-950 px-6 text-center text-white cursor-pointer"
    >
      <BrandLogo variant="dark" size="lg" />
      <p className="mt-4 max-w-xs text-sm text-emerald-100/90 leading-relaxed">
        Jasa Suruh Mahasiswa Universitas Negeri Jakarta
      </p>
      <div className="mt-8 h-1 w-32 overflow-hidden rounded-full bg-emerald-900">
        <div className="h-full w-2/3 rounded-full bg-amber-400 transition-all duration-700" />
      </div>
      <p className="mt-3 text-xs text-emerald-300/80">Ketuk untuk lanjut</p>
    </div>
  );
};
