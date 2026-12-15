import React, {createContext, useContext, useEffect, useMemo, useState} from 'react';
import {INITIAL_BABUNJ_STATE} from '../data/dummyData';
import {
  AlasanPenolakanPreset,
  BabunjState,
  JenisLayanan,
  MetodePembayaran,
  Pesanan,
  Petugas,
  StatusPesanan,
  User,
  UserRole,
} from '../types/babunj';

const STORAGE_KEY = 'babunj_store_v1';

interface CreatePesananInput {
  jenisLayanan: JenisLayanan;
  deskripsi: string;
  lokasi: string;
  deadline: string;
  budget: number;
  estimasiHargaBarang?: number;
}

interface RegisterPetugasInput {
  nama: string;
  email: string;
  nim: string;
  fakultas: string;
  nomorWA: string;
  urlKTM: string;
}

interface BabunjContextValue {
  state: BabunjState;
  activeCustomer: User;
  activePetugas: Petugas;
  activeAdmin: User;
  // Role & Auth
  switchRole: (role: UserRole) => void;
  setActiveCustomer: (id: string) => void;
  setActivePetugas: (id: string) => void;
  loginWithUNJ: (nama: string, email: string, fakultas: string, nomorWA: string) => {ok: boolean; error?: string};
  logout: () => void;
  // Customer flows
  buatPesanan: (input: CreatePesananInput) => Pesanan;
  batalkanPesanan: (pesananId: string, alasan?: string) => void;
  perbaruiDanSiarkanUlang: (
    pesananId: string,
    updates: {deadline: string; deskripsi: string; budget: number; lokasi: string},
  ) => void;
  konfirmasiBayarDanUlas: (
    pesananId: string,
    metode: MetodePembayaran,
    rating: number,
    komentar: string,
  ) => void;
  // Petugas flows
  toggleOnlinePetugas: (petugasId: string) => void;
  terimaPesanan: (pesananId: string, petugasId: string) => {ok: boolean; error?: string};
  tolakPesanan: (
    pesananId: string,
    petugasId: string,
    alasan: AlasanPenolakanPreset,
    detailAlasan?: string,
  ) => void;
  ubahStatusPesananPetugas: (
    pesananId: string,
    nextStatus: Extract<StatusPesanan, 'Sedang dikerjakan' | 'Menunggu konfirmasi'>,
    fotoBukti?: string,
    catatanBukti?: string,
  ) => void;
  daftarSebagaiPetugas: (input: RegisterPetugasInput) => {ok: boolean; error?: string; petugas?: Petugas};
  // Chat
  kirimChat: (pesananId: string, pengirimId: string, isi: string) => void;
  // Admin flows
  verifikasiPetugas: (
    petugasId: string,
    keputusan: 'Disetujui' | 'Ditolak',
    alasanPenolakan?: string,
  ) => void;
  toggleAktifPetugasAdmin: (petugasId: string) => void;
  tandaiNotifikasiDibaca: (notifId: string) => void;
  resetDemoData: () => void;
  // Helpers
  getCustomerById: (id: string) => User | undefined;
  getPetugasById: (id: string) => Petugas | undefined;
  getPesananMasukUntukPetugas: (petugasId: string) => Pesanan[];
  getOnlineApprovedPetugas: () => Petugas[];
}

const BabunjContext = createContext<BabunjContextValue | null>(null);

function nowTimeLabel(): string {
  const d = new Date();
  return d.toLocaleTimeString('id-ID', {hour: '2-digit', minute: '2-digit'});
}

function nowIsoLocal(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function BabunjProvider({children}: {children: React.ReactNode}) {
  const [state, setState] = useState<BabunjState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as BabunjState;
      }
    } catch {
      // Ignore storage errors and use default
    }
    return INITIAL_BABUNJ_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const activeCustomer = useMemo(
    () =>
      state.users.find((u) => u.id === state.activeCustomerId && u.role === 'customer') ||
      state.users.find((u) => u.role === 'customer') ||
      INITIAL_BABUNJ_STATE.users[0],
    [state.users, state.activeCustomerId],
  );

  const activePetugas = useMemo(
    () =>
      state.petugasList.find((p) => p.id === state.activePetugasId) ||
      state.petugasList[0],
    [state.petugasList, state.activePetugasId],
  );

  const activeAdmin = useMemo(
    () =>
      state.users.find((u) => u.id === state.activeAdminId && u.role === 'admin') ||
      state.users.find((u) => u.role === 'admin') ||
      INITIAL_BABUNJ_STATE.users[3],
    [state.users, state.activeAdminId],
  );

  const getOnlineApprovedPetugas = () =>
    state.petugasList.filter(
      (p) => p.statusVerifikasi === 'Disetujui' && p.aktif && p.statusOnline,
    );

  const switchRole = (role: UserRole) => {
    setState((prev) => ({
      ...prev,
      currentRole: role,
      isAuthenticated: true,
    }));
  };

  const setActiveCustomer = (id: string) => {
    setState((prev) => ({...prev, activeCustomerId: id, currentRole: 'customer', isAuthenticated: true}));
  };

  const setActivePetugas = (id: string) => {
    setState((prev) => ({...prev, activePetugasId: id, currentRole: 'petugas', isAuthenticated: true}));
  };

  const loginWithUNJ = (nama: string, email: string, fakultas: string, nomorWA: string) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized.endsWith('@mhs.unj.ac.id') && !normalized.endsWith('@unj.ac.id')) {
      return {
        ok: false,
        error: 'Gunakan email resmi UNJ (@mhs.unj.ac.id atau @unj.ac.id).',
      };
    }

    const existing = state.users.find((u) => u.email.toLowerCase() === normalized && u.role === 'customer');
    if (existing) {
      setState((prev) => ({
        ...prev,
        activeCustomerId: existing.id,
        currentRole: 'customer',
        isAuthenticated: true,
      }));
      return {ok: true};
    }

    const newUser: User = {
      id: `cust-${Date.now()}`,
      nama: nama.trim() || normalized.split('@')[0],
      email: normalized,
      role: 'customer',
      nomorWA: nomorWA.trim() || '081200001122',
      fakultas: fakultas || 'Fakultas Ekonomi dan Bisnis (FEB)',
    };

    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      activeCustomerId: newUser.id,
      currentRole: 'customer',
      isAuthenticated: true,
    }));
    return {ok: true};
  };

  const logout = () => {
    setState((prev) => ({...prev, isAuthenticated: false}));
  };

  const buatPesanan = (input: CreatePesananInput): Pesanan => {
    const onlinePetugas = getOnlineApprovedPetugas();
    const noOnlineAvailable = onlinePetugas.length === 0;
    const id = `ORD-${Math.floor(2410 + Math.random() * 7500)}`;
    const waktuLabel = nowTimeLabel();

    const newOrder: Pesanan = {
      id,
      customerId: activeCustomer.id,
      jenisLayanan: input.jenisLayanan,
      deskripsi: input.deskripsi,
      lokasi: input.lokasi,
      deadline: input.deadline,
      budget: input.budget,
      estimasiHargaBarang: input.jenisLayanan === 'Titip Beli' ? input.estimasiHargaBarang : undefined,
      status: 'Menunggu petugas',
      dibuatPada: nowIsoLocal(),
      semuaPetugasMenolak: noOnlineAvailable,
      timeline: [
        {
          status: 'Menunggu petugas',
          waktu: waktuLabel,
          keterangan: noOnlineAvailable
            ? 'Belum ada petugas online saat ini. Anda bisa ubah deadline atau tunggu.'
            : `Pesanan disiarkan ke ${onlinePetugas.length} petugas online UNJ.`,
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      pesananList: [newOrder, ...prev.pesananList],
      notifications: noOnlineAvailable
        ? [
            {
              id: `notif-${Date.now()}`,
              userId: activeCustomer.id,
              judul: 'Belum Ada Petugas Online',
              pesan: `Pesanan ${id} belum memiliki petugas online. Ubah detail atau coba lagi nanti.`,
              waktu: waktuLabel,
              dibaca: false,
              pesananId: id,
            },
            ...prev.notifications,
          ]
        : prev.notifications,
    }));

    return newOrder;
  };

  const batalkanPesanan = (pesananId: string, alasan?: string) => {
    const waktuLabel = nowTimeLabel();
    setState((prev) => ({
      ...prev,
      pesananList: prev.pesananList.map((p) => {
        if (p.id !== pesananId || p.status !== 'Menunggu petugas') return p;
        return {
          ...p,
          status: 'Dibatalkan',
          alasanBatal: alasan || 'Dibatalkan oleh customer sebelum diambil petugas.',
          semuaPetugasMenolak: false,
          timeline: [
            ...p.timeline,
            {
              status: 'Dibatalkan',
              waktu: waktuLabel,
              keterangan: alasan || 'Pesanan dibatalkan oleh customer.',
            },
          ],
        };
      }),
    }));
  };

  const perbaruiDanSiarkanUlang = (
    pesananId: string,
    updates: {deadline: string; deskripsi: string; budget: number; lokasi: string},
  ) => {
    const waktuLabel = nowTimeLabel();
    const onlineCount = getOnlineApprovedPetugas().length;

    setState((prev) => ({
      ...prev,
      penolakanList: prev.penolakanList.filter((r) => r.pesananId !== pesananId),
      pesananList: prev.pesananList.map((p) => {
        if (p.id !== pesananId) return p;
        return {
          ...p,
          deadline: updates.deadline,
          deskripsi: updates.deskripsi,
          budget: updates.budget,
          lokasi: updates.lokasi,
          semuaPetugasMenolak: onlineCount === 0,
          timeline: [
            ...p.timeline,
            {
              status: 'Menunggu petugas',
              waktu: waktuLabel,
              keterangan:
                onlineCount > 0
                  ? `Detail/deadline diperbarui & disiarkan ulang ke ${onlineCount} petugas online.`
                  : 'Detail diperbarui, menunggu petugas online tersedia.',
            },
          ],
        };
      }),
    }));
  };

  const konfirmasiBayarDanUlas = (
    pesananId: string,
    metode: MetodePembayaran,
    rating: number,
    komentar: string,
  ) => {
    const waktuLabel = nowTimeLabel();
    const isoNow = nowIsoLocal();

    setState((prev) => {
      const target = prev.pesananList.find((p) => p.id === pesananId);
      if (!target || !target.petugasId) return prev;

      const totalBayar = target.budget + (target.estimasiHargaBarang || 0);
      const newPayment = {
        id: `pay-${Date.now()}`,
        pesananId,
        metode,
        jumlah: totalBayar,
        status: 'Lunas' as const,
        waktu: isoNow,
      };

      const newReview = {
        id: `rev-${Date.now()}`,
        pesananId,
        customerId: target.customerId,
        petugasId: target.petugasId,
        rating,
        komentar: komentar.trim() || 'Pelayanan mantap dan tepat waktu!',
        waktu: isoNow,
      };

      const updatedUlasan = [newReview, ...prev.ulasanList];

      // Recalculate rating rata-rata petugas
      const updatedPetugasList = prev.petugasList.map((ptg) => {
        if (ptg.id !== target.petugasId) return ptg;
        const reviewsForPtg = updatedUlasan.filter((u) => u.petugasId === ptg.id);
        const avg =
          reviewsForPtg.length > 0
            ? Number(
                (
                  reviewsForPtg.reduce((sum, r) => sum + r.rating, 0) /
                  reviewsForPtg.length
                ).toFixed(1),
              )
            : ptg.ratingRataRata;
        return {
          ...ptg,
          ratingRataRata: avg,
          totalTugasSelesai: ptg.totalTugasSelesai + 1,
        };
      });

      return {
        ...prev,
        pesananList: prev.pesananList.map((p) =>
          p.id === pesananId
            ? {
                ...p,
                status: 'Selesai',
                timeline: [
                  ...p.timeline,
                  {
                    status: 'Selesai',
                    waktu: waktuLabel,
                    keterangan: `Dikonfirmasi selesai · Pembayaran ${metode} Lunas · Rating ${rating}/5.`,
                  },
                ],
              }
            : p,
        ),
        pembayaranList: [newPayment, ...prev.pembayaranList],
        ulasanList: updatedUlasan,
        petugasList: updatedPetugasList,
      };
    });
  };

  const toggleOnlinePetugas = (petugasId: string) => {
    setState((prev) => {
      const updatedPetugas = prev.petugasList.map((p) => {
        if (p.id !== petugasId) return p;
        if (p.statusVerifikasi !== 'Disetujui' || !p.aktif) return p;
        return {...p, statusOnline: !p.statusOnline};
      });

      const onlineIds = new Set(
        updatedPetugas
          .filter((p) => p.statusVerifikasi === 'Disetujui' && p.aktif && p.statusOnline)
          .map((p) => p.id),
      );

      // Recompute semuaPetugasMenolak on pending orders
      const updatedOrders = prev.pesananList.map((ord) => {
        if (ord.status !== 'Menunggu petugas') return ord;
        const rejectedBy = new Set(
          prev.penolakanList.filter((r) => r.pesananId === ord.id).map((r) => r.petugasId),
        );
        const hasEligible = [...onlineIds].some((id) => !rejectedBy.has(id));
        return {...ord, semuaPetugasMenolak: !hasEligible};
      });

      return {
        ...prev,
        petugasList: updatedPetugas,
        pesananList: updatedOrders,
      };
    });
  };

  const terimaPesanan = (pesananId: string, petugasId: string) => {
    const order = state.pesananList.find((p) => p.id === pesananId);
    const ptg = state.petugasList.find((p) => p.id === petugasId);

    if (!order || order.status !== 'Menunggu petugas') {
      return {ok: false, error: 'Pesanan sudah diambil petugas lain atau dibatalkan.'};
    }
    if (!ptg || !ptg.statusOnline || ptg.statusVerifikasi !== 'Disetujui' || !ptg.aktif) {
      return {ok: false, error: 'Aktifkan status Online terlebih dahulu untuk menerima pesanan.'};
    }

    const waktuLabel = nowTimeLabel();

    setState((prev) => ({
      ...prev,
      pesananList: prev.pesananList.map((p) =>
        p.id === pesananId
          ? {
              ...p,
              status: 'Diterima',
              petugasId,
              semuaPetugasMenolak: false,
              timeline: [
                ...p.timeline,
                {
                  status: 'Diterima',
                  waktu: waktuLabel,
                  keterangan: `Diterima oleh ${ptg.nama}. Chat dalam aplikasi sudah aktif.`,
                },
              ],
            }
          : p,
      ),
      chatList: [
        ...prev.chatList,
        {
          id: `chat-${Date.now()}`,
          pesananId,
          pengirimId: petugasId,
          isi: `Halo! Saya ${ptg.nama.split(' ')[0]}, pesanan kamu sudah saya terima dan segera saya proses ya.`,
          waktu: waktuLabel,
        },
      ],
      notifications: [
        {
          id: `notif-${Date.now()}`,
          userId: order.customerId,
          judul: 'Petugas Ditemukan',
          pesan: `${ptg.nama} menerima pesanan ${pesananId}.`,
          waktu: waktuLabel,
          dibaca: false,
          pesananId,
        },
        ...prev.notifications,
      ],
    }));

    return {ok: true};
  };

  const tolakPesanan = (
    pesananId: string,
    petugasId: string,
    alasan: AlasanPenolakanPreset,
    detailAlasan?: string,
  ) => {
    const waktuLabel = nowTimeLabel();
    const isoNow = nowIsoLocal();

    setState((prev) => {
      const alreadyRejected = prev.penolakanList.some(
        (r) => r.pesananId === pesananId && r.petugasId === petugasId,
      );
      const newRejection = alreadyRejected
        ? null
        : {
            id: `rej-${Date.now()}`,
            pesananId,
            petugasId,
            alasan,
            detailAlasan: detailAlasan?.trim() || undefined,
            waktu: isoNow,
          };

      const nextPenolakanList = newRejection
        ? [newRejection, ...prev.penolakanList]
        : prev.penolakanList;

      const rejectedIds = new Set(
        nextPenolakanList.filter((r) => r.pesananId === pesananId).map((r) => r.petugasId),
      );

      const remainingOnline = prev.petugasList.filter(
        (p) =>
          p.statusVerifikasi === 'Disetujui' &&
          p.aktif &&
          p.statusOnline &&
          !rejectedIds.has(p.id),
      );

      const allRejected = remainingOnline.length === 0;
      const targetOrder = prev.pesananList.find((p) => p.id === pesananId);

      const updatedOrders = prev.pesananList.map((p) => {
        if (p.id !== pesananId) return p;
        return {
          ...p,
          semuaPetugasMenolak: allRejected,
          timeline: [
            ...p.timeline,
            {
              status: 'Menunggu petugas' as StatusPesanan,
              waktu: waktuLabel,
              keterangan: allRejected
                ? 'Semua petugas online berhalangan. Menunggu keputusan customer (ubah deadline atau batalkan).'
                : `Dialihkan ke ${remainingOnline.length} petugas online lainnya.`,
            },
          ],
        };
      });

      const nextNotifs =
        allRejected && targetOrder
          ? [
              {
                id: `notif-${Date.now()}`,
                userId: targetOrder.customerId,
                judul: 'Pesanan Butuh Penyesuaian',
                pesan: `Semua petugas online saat ini menolak ${pesananId} (alasan terakhir: ${alasan}). Ubah deadline/detail atau batalkan pesanan.`,
                waktu: waktuLabel,
                dibaca: false,
                pesananId,
              },
              ...prev.notifications,
            ]
          : prev.notifications;

      return {
        ...prev,
        penolakanList: nextPenolakanList,
        pesananList: updatedOrders,
        notifications: nextNotifs,
      };
    });
  };

  const ubahStatusPesananPetugas = (
    pesananId: string,
    nextStatus: Extract<StatusPesanan, 'Sedang dikerjakan' | 'Menunggu konfirmasi'>,
    fotoBukti?: string,
    catatanBukti?: string,
  ) => {
    const waktuLabel = nowTimeLabel();
    setState((prev) => {
      const target = prev.pesananList.find((p) => p.id === pesananId);
      if (!target) return prev;

      return {
        ...prev,
        pesananList: prev.pesananList.map((p) => {
          if (p.id !== pesananId) return p;
          return {
            ...p,
            status: nextStatus,
            fotoBuktiSelesai: fotoBukti || p.fotoBuktiSelesai,
            catatanBukti: catatanBukti || p.catatanBukti,
            timeline: [
              ...p.timeline,
              {
                status: nextStatus,
                waktu: waktuLabel,
                keterangan:
                  nextStatus === 'Sedang dikerjakan'
                    ? 'Petugas mulai mengerjakan pesanan.'
                    : 'Petugas mengunggah foto bukti selesai. Menunggu konfirmasi customer.',
              },
            ],
          };
        }),
        notifications:
          nextStatus === 'Menunggu konfirmasi'
            ? [
                {
                  id: `notif-${Date.now()}`,
                  userId: target.customerId,
                  judul: 'Bukti Selesai Diunggah',
                  pesan: `Pesanan ${pesananId} selesai dikerjakan. Konfirmasi hasil, bayar, dan beri rating.`,
                  waktu: waktuLabel,
                  dibaca: false,
                  pesananId,
                },
                ...prev.notifications,
              ]
            : prev.notifications,
      };
    });
  };

  const daftarSebagaiPetugas = (input: RegisterPetugasInput) => {
    const email = input.email.trim().toLowerCase();
    if (!email.endsWith('@mhs.unj.ac.id') && !email.endsWith('@unj.ac.id')) {
      return {ok: false, error: 'Email pendaftar wajib menggunakan domain UNJ (@mhs.unj.ac.id).'};
    }
    if (!input.nama.trim() || !input.nim.trim() || !input.nomorWA.trim()) {
      return {ok: false, error: 'Lengkapi nama, NIM, dan nomor WhatsApp aktif.'};
    }

    const newPetugas: Petugas = {
      id: `ptg-${Date.now()}`,
      nama: input.nama.trim(),
      email,
      role: 'petugas',
      nomorWA: input.nomorWA.trim(),
      fakultas: input.fakultas,
      nim: input.nim.trim(),
      urlKTM: input.urlKTM || `ktm-preview://${input.nim.trim()}`,
      statusVerifikasi: 'Menunggu verifikasi admin',
      statusOnline: false,
      ratingRataRata: 0,
      aktif: false,
      totalTugasSelesai: 0,
    };

    setState((prev) => ({
      ...prev,
      petugasList: [newPetugas, ...prev.petugasList],
      activePetugasId: newPetugas.id,
      currentRole: 'petugas',
      isAuthenticated: true,
    }));

    return {ok: true, petugas: newPetugas};
  };

  const kirimChat = (pesananId: string, pengirimId: string, isi: string) => {
    const trimmed = isi.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      chatList: [
        ...prev.chatList,
        {
          id: `chat-${Date.now()}`,
          pesananId,
          pengirimId,
          isi: trimmed,
          waktu: nowTimeLabel(),
        },
      ],
    }));
  };

  const verifikasiPetugas = (
    petugasId: string,
    keputusan: 'Disetujui' | 'Ditolak',
    alasanPenolakan?: string,
  ) => {
    const waktuLabel = nowTimeLabel();
    setState((prev) => {
      const target = prev.petugasList.find((p) => p.id === petugasId);
      if (!target) return prev;

      return {
        ...prev,
        petugasList: prev.petugasList.map((p) => {
          if (p.id !== petugasId) return p;
          return {
            ...p,
            statusVerifikasi: keputusan,
            alasanPenolakanVerifikasi:
              keputusan === 'Ditolak'
                ? alasanPenolakan?.trim() || 'Foto KTM kurang jelas atau data NIM tidak sesuai.'
                : undefined,
            aktif: keputusan === 'Disetujui',
            statusOnline: false,
          };
        }),
        notifications: [
          {
            id: `notif-${Date.now()}`,
            userId: petugasId,
            judul:
              keputusan === 'Disetujui'
                ? 'Akun Petugas Disetujui'
                : 'Pendaftaran Petugas Ditolak',
            pesan:
              keputusan === 'Disetujui'
                ? 'Selamat! Akun petugas Anda sudah aktif. Aktifkan status Online untuk menerima pesanan.'
                : `Pendaftaran ditolak: ${alasanPenolakan?.trim() || 'Foto KTM kurang jelas.'}`,
            waktu: waktuLabel,
            dibaca: false,
          },
          ...prev.notifications,
        ],
      };
    });
  };

  const toggleAktifPetugasAdmin = (petugasId: string) => {
    setState((prev) => ({
      ...prev,
      petugasList: prev.petugasList.map((p) => {
        if (p.id !== petugasId) return p;
        const nextAktif = !p.aktif;
        return {
          ...p,
          aktif: nextAktif,
          statusOnline: nextAktif ? p.statusOnline : false,
        };
      }),
    }));
  };

  const tandaiNotifikasiDibaca = (notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notifId ? {...n, dibaca: true} : n,
      ),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_BABUNJ_STATE);
  };

  const getCustomerById = (id: string) => state.users.find((u) => u.id === id);
  const getPetugasById = (id: string) => state.petugasList.find((p) => p.id === id);

  const getPesananMasukUntukPetugas = (petugasId: string) => {
    const ptg = state.petugasList.find((p) => p.id === petugasId);
    if (!ptg || !ptg.statusOnline || ptg.statusVerifikasi !== 'Disetujui' || !ptg.aktif) {
      return [];
    }
    const rejectedIds = new Set(
      state.penolakanList.filter((r) => r.petugasId === petugasId).map((r) => r.pesananId),
    );
    return state.pesananList.filter(
      (ord) => ord.status === 'Menunggu petugas' && !rejectedIds.has(ord.id),
    );
  };

  const value: BabunjContextValue = {
    state,
    activeCustomer,
    activePetugas,
    activeAdmin,
    switchRole,
    setActiveCustomer,
    setActivePetugas,
    loginWithUNJ,
    logout,
    buatPesanan,
    batalkanPesanan,
    perbaruiDanSiarkanUlang,
    konfirmasiBayarDanUlas,
    toggleOnlinePetugas,
    terimaPesanan,
    tolakPesanan,
    ubahStatusPesananPetugas,
    daftarSebagaiPetugas,
    kirimChat,
    verifikasiPetugas,
    toggleAktifPetugasAdmin,
    tandaiNotifikasiDibaca,
    resetDemoData,
    getCustomerById,
    getPetugasById,
    getPesananMasukUntukPetugas,
    getOnlineApprovedPetugas,
  };

  return <BabunjContext.Provider value={value}>{children}</BabunjContext.Provider>;
}

export function useBabunj() {
  const ctx = useContext(BabunjContext);
  if (!ctx) throw new Error('useBabunj must be used inside BabunjProvider');
  return ctx;
}
