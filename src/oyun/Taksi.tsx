// Şile Kampüs Taksicisi oyun döngüsü: aktif 1 yolcu NPC + 1 hedef halka/ışık huzmesi
import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { oyun, useArayuz } from '../durum';
import { yerBul, type Nokta } from '../veri';
import { yuk } from '../arazi';
import { taksiDiyaloglari, taksiDuraklari, TAKSI_MODELLER, type TaksiDuragi } from '../icerik/taksiDuraklari';
import { Karakter, type KarakterDurum } from './Karakter';
import { Isaret } from './Gorevler';
import { basariSesi, basarisizSesi, baslaSesi } from './ses';

interface HazirDurak extends TaksiDuragi { nokta: Nokta }

function cagriSec(duraklar: HazirDurak[], sonAlisId?: string): { alis: HazirDurak; varis: HazirDurak; sure: number; ucret: number; diyalog: string } {
  const havuz = duraklar.filter((d) => d.id !== sonAlisId);
  const alis = havuz[Math.floor(Math.random() * havuz.length)] ?? duraklar[0];
  const hedefler = duraklar.filter((d) => d.id !== alis.id);
  const populer = hedefler.filter((d) => d.populer);
  const varisPool = populer.length && Math.random() < 0.62 ? populer : hedefler;
  const varis = varisPool[Math.floor(Math.random() * varisPool.length)] ?? hedefler[0];
  const mesafe = Math.hypot(varis.nokta[0] - alis.nokta[0], varis.nokta[1] - alis.nokta[1]);
  const sure = Math.max(35, Math.round(mesafe / 11 + 24));
  const ucret = Math.round(45 + mesafe * 0.45);
  const sozler = taksiDiyaloglari[varis.id] ?? [`Drop me off at ${varis.ad}, please!`];
  const diyalog = sozler[Math.floor(Math.random() * sozler.length)];
  return { alis, varis, sure, ucret, diyalog };
}

export function Taksi() {
  const duraklar = useMemo<HazirDurak[]>(() => taksiDuraklari.map((d) => ({ ...d, nokta: yerBul(d.yer) })), []);
  const asama = useArayuz((s) => s.taksiAsama);
  const faz = useArayuz((s) => s.faz);
  const [cagri, setCagri] = useState(() => cagriSec(duraklar));
  const [yolcuModel, setYolcuModel] = useState(() => TAKSI_MODELLER[0]);

  const ic = useRef({
    kuruldu: false,
    bekle: 0,
    kalan: 0,
    sonYazilan: -1,
    mesajTimer: 0,
  });

  const yolcuDurum = useMemo<KarakterDurum>(() => ({
    x: cagri.alis.nokta[0],
    y: 0,
    zy: yuk(cagri.alis.nokta[0], cagri.alis.nokta[1]),
    z: cagri.alis.nokta[1],
    yon: Math.atan2(oyun.araba.x - cagri.alis.nokta[0], oyun.araba.z - cagri.alis.nokta[1]),
    anim: 'idle',
    gorunur: true,
  }), [cagri.alis.nokta]);

  useFrame((_, dtHam) => {
    const A = useArayuz.getState();
    if (A.faz !== 'oyun' || A.duraklatildi) return;
    const dt = Math.min(dtHam, 0.05);
    const I = ic.current;

    if (!I.kuruldu) {
      I.kuruldu = true;
      oyun.hedef = { x: cagri.alis.nokta[0], z: cagri.alis.nokta[1] };
      A.ayarla({
        taksiAsama: 'bekliyor',
        taksiAlisAd: cagri.alis.ad,
        taksiVarisAd: cagri.varis.ad,
        taksiSure: cagri.sure,
        taksiKalan: cagri.sure,
      });
    }

    if (I.mesajTimer > 0) {
      I.mesajTimer -= dt;
      if (I.mesajTimer <= 0 && A.taksiMesaj) A.ayarla({ taksiMesaj: null });
    }

    if (A.taksiAsama === 'ara') {
      I.bekle -= dt;
      if (I.bekle <= 0) {
        const yeni = cagriSec(duraklar, cagri.alis.id);
        setCagri(yeni);
        setYolcuModel(TAKSI_MODELLER[Math.floor(Math.random() * TAKSI_MODELLER.length)]);
        oyun.hedef = { x: yeni.alis.nokta[0], z: yeni.alis.nokta[1] };
        A.ayarla({
          taksiAsama: 'bekliyor',
          taksiAlisAd: yeni.alis.ad,
          taksiVarisAd: yeni.varis.ad,
          taksiSure: yeni.sure,
          taksiKalan: yeni.sure,
          konusma: null,
        });
      }
      return;
    }

    if (!oyun.arabada) return;
    const a = oyun.araba;

    if (A.taksiAsama === 'bekliyor') {
      const d = Math.hypot(a.x - cagri.alis.nokta[0], a.z - cagri.alis.nokta[1]);
      if (d < 5.5 && Math.abs(a.hiz) < 7) {
        I.kalan = cagri.sure;
        I.sonYazilan = -1;
        oyun.hedef = { x: cagri.varis.nokta[0], z: cagri.varis.nokta[1] };
        A.ayarla({
          taksiAsama: 'aldi',
          taksiSure: cagri.sure,
          taksiKalan: cagri.sure,
          konusma: { ad: 'Passenger (Student)', soz: cagri.diyalog },
        });
        baslaSesi();
        setTimeout(() => {
          const cur = useArayuz.getState();
          if (cur.konusma?.soz === cagri.diyalog) cur.ayarla({ konusma: null });
        }, 5500);
      }
      return;
    }

    if (A.taksiAsama === 'aldi') {
      I.kalan -= dt;
      const yaz = Math.ceil(I.kalan * 10);
      if (yaz !== I.sonYazilan) {
        I.sonYazilan = yaz;
        A.ayarla({ taksiKalan: Math.max(0, I.kalan) });
      }
      const d = Math.hypot(a.x - cagri.varis.nokta[0], a.z - cagri.varis.nokta[1]);
      if (d < 6.2) {
        const oran = I.kalan / cagri.sure;
        const bahsis = oran > 0.45 ? 25 : oran > 0.25 ? 10 : 0;
        const yildiz = oran > 0.45 ? 5 : oran > 0.25 ? 4 : 3;
        const toplam = cagri.ucret + bahsis;
        oyun.hedef = null;
        I.bekle = 2;
        I.mesajTimer = 4.5;
        A.ayarla({
          taksiAsama: 'ara',
          taksiKasa: A.taksiKasa + toplam,
          taksiYolcuSayisi: A.taksiYolcuSayisi + 1,
          taksiYildizToplam: A.taksiYildizToplam + yildiz,
          taksiMesaj: `+${cagri.ucret} ₺${bahsis ? ` + ${bahsis} ₺ tip` : ''} · ${'⭐'.repeat(yildiz)}`,
          konusma: null,
        });
        basariSesi();
      } else if (I.kalan <= 0) {
        oyun.hedef = null;
        I.bekle = 2;
        I.mesajTimer = 4;
        A.ayarla({
          taksiAsama: 'ara',
          taksiYolcuSayisi: A.taksiYolcuSayisi + 1,
          taksiYildizToplam: A.taksiYildizToplam + 1,
          taksiMesaj: "Time's up! Passenger got out · ⭐",
          konusma: null,
        });
        basarisizSesi();
      }
    }
  });

  if (faz === 'baslik') return null;
  return (
    <>
      {asama === 'bekliyor' && (
        <>
          <Karakter model={yolcuModel} durum={yolcuDurum} />
          <Isaret nokta={cagri.alis.nokta} renk="#ffcc33" huzme />
        </>
      )}
      {asama === 'aldi' && <Isaret nokta={cagri.varis.nokta} renk="#22c55e" huzme />}
    </>
  );
}
