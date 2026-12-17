// Drift Challenge mode: marked Drift Zones (2x points), combo x1..x5 & reliable retry reset
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { oyun, useArayuz } from '../durum';
import { yuk } from '../arazi';
import { driftSeviyeAl } from '../icerik/driftSeviyeleri';
import { fareyiBirak, tus } from './girdi';
import { basariSesi, basarisizSesi } from './ses';

export function Drift() {
  const driftSeviye = useArayuz((s) => s.driftSeviye);
  const driftDurum = useArayuz((s) => s.driftDurum);
  const driftZoneIcinde = useArayuz((s) => s.driftZoneIcinde);
  const faz = useArayuz((s) => s.faz);

  const ic = useRef({
    kurulanAnahtar: '',
    skor: 0,
    anlik: 0,
    combo: 1,
    comboSure: 0,
    durmaSure: 0,
    kalan: 45,
    uiTimer: 0,
  });

  useFrame((_, dtHam) => {
    const A = useArayuz.getState();
    if (A.faz !== 'oyun' || A.duraklatildi) return;
    const I = ic.current;

    if (A.driftDurum === 'onbilgi') {
      if (I.kurulanAnahtar !== '') I.kurulanAnahtar = '';
      const st = driftSeviyeAl(A.driftSeviye);
      oyun.araba.x = st.baslangic.x;
      oyun.araba.z = st.baslangic.z;
      oyun.araba.y = yuk(st.baslangic.x, st.baslangic.z);
      oyun.araba.yon = st.baslangic.yon;
      oyun.araba.hiz = 0; oyun.araba.vx = 0; oyun.araba.vz = 0; oyun.araba.driftAci = 0;
      oyun.arabada = true;
      oyun.oyuncu.gorunur = false;
      oyun.kamera.yaw = st.baslangic.yon;
      oyun.hedef = { x: st.zone.x, z: st.zone.z };
      return;
    }

    if (A.driftDurum !== 'suruyor') return;

    const dt = Math.min(dtHam, 0.05);
    const st = driftSeviyeAl(A.driftSeviye);
    const anahtar = `${A.driftSeviye}-${A.driftDeneme}`;

    if (I.kurulanAnahtar !== anahtar) {
      I.kurulanAnahtar = anahtar;
      I.skor = 0;
      I.anlik = 0;
      I.combo = 1;
      I.comboSure = 0;
      I.durmaSure = 0;
      I.kalan = st.sure;
      I.uiTimer = 0;
      Object.assign(oyun.araba, {
        x: st.baslangic.x,
        z: st.baslangic.z,
        y: yuk(st.baslangic.x, st.baslangic.z),
        yon: st.baslangic.yon,
        hiz: 0, vx: 0, vz: 0, driftAci: 0, carpti: false, direksiyon: 0,
      });
      oyun.arabada = true;
      oyun.oyuncu.gorunur = false;
      oyun.kamera.yaw = st.baslangic.yon;
      oyun.hedef = { x: st.zone.x, z: st.zone.z };
      A.ayarla({
        arabada: true,
        driftSkor: 0,
        driftHedef: st.hedefSkor,
        driftCombo: 1,
        driftAci: 0,
        driftAnlik: 0,
        driftKalan: st.sure,
        driftAktif: false,
        driftZoneIcinde: false,
      });
    }

    const a = oyun.araba;
    I.kalan = Math.max(0, I.kalan - dt);

    if (a.carpti) {
      if (I.anlik > 0) basarisizSesi();
      I.anlik = 0;
      I.combo = 1;
      I.comboSure = 0;
      I.durmaSure = 0;
      a.carpti = false;
    }

    const hiz = Math.hypot(a.vx, a.vz);
    const elFreni = tus('Space');
    const zoneIcinde = Math.hypot(a.x - st.zone.x, a.z - st.zone.z) <= st.zone.r;
    const kayiyor = hiz > 3.3 && (a.driftAci >= 8 || (elFreni && Math.abs(a.direksiyon) > 0.08));

    if (kayiyor) {
      I.durmaSure = 0;
      I.comboSure += dt;
      I.combo = Math.min(5, 1 + Math.floor(I.comboSure / 1.5));
      const carpan = zoneIcinde ? 2 : 1;
      I.anlik += (Math.max(10, a.driftAci) * 5.2 + hiz * 6.5) * dt * I.combo * carpan;
    } else if (I.anlik > 0) {
      I.durmaSure += dt;
      if (I.durmaSure >= 0.35) {
        I.skor += Math.round(I.anlik);
        I.anlik = 0;
        I.combo = 1;
        I.comboSure = 0;
        I.durmaSure = 0;
      }
    }

    const toplam = I.skor + Math.round(I.anlik);
    if (toplam >= st.hedefSkor) {
      I.skor = toplam;
      I.anlik = 0;
      basariSesi();
      fareyiBirak();
      A.ayarla({
        driftSkor: I.skor,
        driftHedef: st.hedefSkor,
        driftAnlik: 0,
        driftCombo: 1,
        driftAci: 0,
        driftAktif: false,
        driftZoneIcinde: zoneIcinde,
        driftKalan: I.kalan,
        driftDurum: 'seviyeTamam',
      });
      return;
    }

    if (I.kalan <= 0) {
      I.skor = toplam;
      I.anlik = 0;
      basarisizSesi();
      fareyiBirak();
      A.ayarla({
        driftSkor: I.skor,
        driftAnlik: 0,
        driftKalan: 0,
        driftAktif: false,
        driftZoneIcinde: false,
        driftDurum: 'basarisiz',
      });
      return;
    }

    I.uiTimer += dt;
    if (I.uiTimer >= 0.08) {
      I.uiTimer = 0;
      A.ayarla({
        driftSkor: I.skor,
        driftHedef: st.hedefSkor,
        driftCombo: I.combo,
        driftAci: Math.max(a.driftAci, kayiyor ? 10 : 0),
        driftAnlik: Math.round(I.anlik),
        driftKalan: I.kalan,
        driftAktif: kayiyor,
        driftZoneIcinde: zoneIcinde,
      });
    }
  });

  if (faz === 'baslik' || driftDurum !== 'suruyor') return null;
  const st = driftSeviyeAl(driftSeviye);
  const zy = yuk(st.zone.x, st.zone.z) + 0.08;
  const renk = driftZoneIcinde ? '#22c55e' : '#f97316';

  return (
    <group position={[st.zone.x, zy, st.zone.z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[st.zone.r - 0.65, st.zone.r, 40]} />
        <meshBasicMaterial color={renk} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[st.zone.r - 0.65, 32]} />
        <meshBasicMaterial color={renk} transparent opacity={0.12} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
