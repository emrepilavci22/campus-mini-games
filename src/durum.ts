// Oyun durumu: arayüz için zustand, her karede değişenler için düz nesne
import { create } from 'zustand';
import { baslangic, arabaBaslangic } from './veri';
import { yuk } from './arazi';

export type Faz = 'baslik' | 'gecis' | 'oyun';
export type GorevDurum = 'bekliyor' | 'suruyor' | 'tamam' | 'basarisiz';

/** Grafik kalitesi. Laboratuvar bilgisayarları için oyun en hafif ayarla başlar; G tuşu bir üst ayara geçer. */
export type Grafik = 'dusuk' | 'normal' | 'yuksek';
export const GRAFIK: Record<Grafik, { ad: string; aciklama: string; dpr: number | [number, number]; golge: number; sonraki: Grafik }> = {
  dusuk: { ad: 'LOW', aciklama: 'Fastest: lower resolution, soft shadows', dpr: 0.75, golge: 1024, sonraki: 'normal' },
  normal: { ad: 'NORMAL', aciklama: 'Full resolution', dpr: 1, golge: 2048, sonraki: 'yuksek' },
  yuksek: { ad: 'HIGH', aciklama: 'Crisp Retina resolution, sharp shadows', dpr: [1, 2], golge: 4096, sonraki: 'dusuk' },
};
const GRAFIK_ANAHTAR = 'sile-hikayeleri-grafik';
const ilkGrafik = (): Grafik => {
  try { const g = localStorage.getItem(GRAFIK_ANAHTAR); if (g === 'dusuk' || g === 'normal' || g === 'yuksek') return g; } catch { /* gizli pencere */ }
  return 'dusuk';
};
export const grafikKaydet = (g: Grafik) => { try { localStorage.setItem(GRAFIK_ANAHTAR, g); } catch { /* gizli pencere */ } };

interface Arayuz {
  faz: Faz;
  gece: boolean;
  foto: boolean;
  buyukHarita: boolean;
  yardim: boolean;
  nasil: boolean;
  katkilar: boolean;
  grafik: Grafik;
  arabada: boolean;
  arabaYakin: boolean;
  penguen: number;
  akts: number;
  gorevNo: number; // 1: Derse yetiş, 2: Kahve molası, 3: bitti
  gorevDurum: GorevDurum;
  gorevAsama: number;
  kalan: number;
  afis: null | { ust: string; baslik: string; alt?: string; tur: 'basla' | 'tamam' | 'basarisiz' | 'bilgi'; n: number };
  ipucu: string;
  kart: null | { ad: string; foto?: string };
  /** yanına gelinen öğrencinin sözü (src/icerik/kisiler.ts) */
  konusma: null | { ad: string; soz: string };
  yakinAfis: string | null;
  afisBuyuk: boolean;
  kasifAdi: string;
  gorulenAfisler: string[];
  gizliSifre: string | null;
  ipucuPencere: boolean;
  sandikDurum: 'kapali' | 'kilitli' | 'acik';
  bitirmeSuresi: number;
  karakterCinsiyet: 'kadin' | 'erkek';
  karakterModel: string;
  karakterRenk: string;
  oyunModu: 'taksi' | 'hazine' | 'park' | 'drift';
  taksiRenk: 'sari' | 'lacivert';
  taksiKasa: number;
  taksiYolcuSayisi: number;
  taksiYildizToplam: number;
  taksiAsama: 'bekliyor' | 'aldi' | 'ara';
  taksiAlisAd: string;
  taksiVarisAd: string;
  taksiSure: number;
  taksiKalan: number;
  taksiMesaj: string | null;
  parkAsama: number;
  parkHasar: number;
  parkYildiz: number;
  parkIlerleme: number;
  parkDurum: 'suruyor' | 'tamam' | 'basarisiz';
  parkSure: number;
  parkMesaj: string | null;
  driftSeviye: number;
  driftSkor: number;
  driftHedef: number;
  driftCombo: number;
  driftAci: number;
  driftAnlik: number;
  driftKalan: number;
  driftAktif: boolean;
  driftZoneIcinde: boolean;
  driftDeneme: number;
  driftDurum: 'onbilgi' | 'suruyor' | 'seviyeTamam' | 'basarisiz';
  duraklatildi: boolean;
  sesAcik: boolean;
  ayarla: (p: Partial<Arayuz>) => void;
  afisGoster: (a: Omit<NonNullable<Arayuz['afis']>, 'n'>, sure?: number) => void;
}

let afisSayac = 0;
let afisZaman: ReturnType<typeof setTimeout> | undefined;
export const useArayuz = create<Arayuz>((set) => ({
  faz: 'baslik', gece: false, foto: false, buyukHarita: false, yardim: false, nasil: false, katkilar: false, grafik: ilkGrafik(),
  arabada: false, arabaYakin: false, penguen: 0, akts: 0,
  gorevNo: 1, gorevDurum: 'bekliyor', gorevAsama: 0, kalan: 0, afis: null, ipucu: '', kart: null, konusma: null, yakinAfis: null, afisBuyuk: false, kasifAdi: '', gorulenAfisler: [], gizliSifre: null, ipucuPencere: false, sandikDurum: 'kapali', bitirmeSuresi: 0, karakterCinsiyet: 'erkek', karakterModel: 'male-a', karakterRenk: '#2563eb',
  oyunModu: 'taksi', taksiRenk: 'sari', taksiKasa: 0, taksiYolcuSayisi: 0, taksiYildizToplam: 0, taksiAsama: 'bekliyor', taksiAlisAd: '', taksiVarisAd: '', taksiSure: 0, taksiKalan: 0, taksiMesaj: null,
  parkAsama: 1, parkHasar: 0, parkYildiz: 0, parkIlerleme: 0, parkDurum: 'suruyor', parkSure: 0, parkMesaj: null,
  driftSeviye: 1, driftSkor: 0, driftHedef: 1000, driftCombo: 1, driftAci: 0, driftAnlik: 0, driftKalan: 45, driftAktif: false, driftZoneIcinde: false, driftDeneme: 1, driftDurum: 'onbilgi',
  duraklatildi: false, sesAcik: true,
  ayarla: (p) => set(p),
  afisGoster: (a, sure = 4200) => {
    const n = ++afisSayac;
    set({ afis: { ...a, n } });
    clearTimeout(afisZaman);
    afisZaman = setTimeout(() => set((s) => (s.afis?.n === n ? { afis: null } : {})), sure);
  },
}));

/** Her karede değişen, React'e bağlı olmayan durum */
export const oyun = {
  oyuncu: { x: baslangic.x, y: 0, zy: yuk(baslangic.x, baslangic.z), z: baslangic.z, vy: 0, yon: baslangic.yon, hiz: 0, yerde: true, anim: 'idle' as string, animHiz: 1, gorunur: true },
  araba: { x: arabaBaslangic.x, y: yuk(arabaBaslangic.x, arabaBaslangic.z), z: arabaBaslangic.z, yon: arabaBaslangic.yon, hiz: 0, vx: 0, vz: 0, driftAci: 0, carpti: false, direksiyon: 0, egim: 0, yatis: 0 },
  kamera: { yaw: baslangic.yon, pitch: 0.24, mesafe: 6 },
  arabada: false,
  hedef: null as null | { x: number; z: number },
  fps: 0,
  kareMs: 0,
  zaman: 0,
  gecisT: 0,
};
export type Oyun = typeof oyun;
