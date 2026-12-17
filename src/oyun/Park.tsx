// Parking Master mode: 1 active parking bay, low-poly traffic cones, collision & 1.5s Hold-to-Park
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { oyun, useArayuz } from '../durum';
import { yerBul, type Nokta } from '../veri';
import { yuk } from '../arazi';
import { parkGorevleri } from '../icerik/parkGorevleri';
import { carpisma } from './carpisma';
import { fareyiBirak } from './girdi';
import { basariSesi, basarisizSesi } from './ses';

const aciFark = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const tmp = { x: 0, z: 0 };

function Koni({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, yuk(x, z), z]}>
      <mesh position={[0, 0.025, 0]}>
        <boxGeometry args={[0.46, 0.05, 0.46]} />
        <meshLambertMaterial color="#1f2937" />
      </mesh>
      <mesh position={[0, 0.34, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.21, 0.62, 8]} />
        <meshLambertMaterial color="#f97316" />
      </mesh>
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.09, 0.14, 0.12, 8]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
    </group>
  );
}

export function Park() {
  const parkAsama = useArayuz((s) => s.parkAsama);
  const parkDurum = useArayuz((s) => s.parkDurum);
  const parkIlerleme = useArayuz((s) => s.parkIlerleme);
  const faz = useArayuz((s) => s.faz);

  const hazir = useMemo(() => parkGorevleri.map((p) => {
    const nokta = yerBul(p.hedef.yer);
    const en = p.hedef.en ?? 2.9;
    const boy = p.hedef.boy ?? 5.4;
    const s = Math.sin(p.hedef.yon), c = Math.cos(p.hedef.yon);
    const koniler: Nokta[] = [
      [-en / 2 - 0.35, -boy / 2 - 0.35],
      [en / 2 + 0.35, -boy / 2 - 0.35],
      [-en / 2 - 0.35, 0],
      [en / 2 + 0.35, 0],
      [-en / 2 - 0.35, boy / 2 + 0.35],
      [en / 2 + 0.35, boy / 2 + 0.35],
    ].map(([lx, lz]) => [nokta[0] + c * lx + s * lz, nokta[1] - s * lx + c * lz]);
    return { ...p, nokta, en, boy, koniler };
  }), []);

  const aktif = hazir[parkAsama - 1] ?? hazir[0];
  const ic = useRef({
    kurulanAsama: 0,
    holdT: 0,
    sonIlerleme: 0,
    carpismaBekle: 0,
    mesajTimer: 0,
  });

  useFrame((_, dtHam) => {
    const A = useArayuz.getState();
    if (A.faz !== 'oyun' || A.duraklatildi || A.parkDurum !== 'suruyor') return;
    const dt = Math.min(dtHam, 0.05);
    const I = ic.current;

    if (I.mesajTimer > 0) {
      I.mesajTimer -= dt;
      if (I.mesajTimer <= 0 && A.parkMesaj) A.ayarla({ parkMesaj: null });
    }

    if (I.kurulanAsama !== A.parkAsama) {
      I.kurulanAsama = A.parkAsama;
      I.holdT = 0;
      I.sonIlerleme = 0;
      I.carpismaBekle = 1.0;
      const st = hazir[A.parkAsama - 1] ?? hazir[0];
      Object.assign(oyun.araba, {
        x: st.baslangic.x,
        z: st.baslangic.z,
        y: yuk(st.baslangic.x, st.baslangic.z),
        yon: st.baslangic.yon,
        hiz: 0,
        direksiyon: 0,
      });
      oyun.arabada = true;
      oyun.oyuncu.gorunur = false;
      oyun.kamera.yaw = st.baslangic.yon;
      oyun.hedef = { x: st.nokta[0], z: st.nokta[1] };
      if (!A.arabada || A.parkIlerleme !== 0) A.ayarla({ arabada: true, parkIlerleme: 0 });
    }

    const a = oyun.araba;
    if (I.carpismaBekle > 0) I.carpismaBekle -= dt;
    else {
      let carpti = carpisma.coz(a.x, a.z, 1.15, tmp) || carpisma.icindeMi(a.x, a.z);
      if (!carpti) {
        for (const k of aktif.koniler) {
          if (Math.hypot(a.x - k[0], a.z - k[1]) < 1.25) { carpti = true; break; }
        }
      }
      if (carpti && Math.abs(a.hiz) > 0.6) {
        I.carpismaBekle = 1.4;
        const yeniHasar = A.parkHasar + 1;
        I.mesajTimer = 2.2;
        basarisizSesi();
        if (yeniHasar >= 3) {
          oyun.hedef = null;
          fareyiBirak();
          A.ayarla({ parkHasar: 3, parkDurum: 'basarisiz', parkIlerleme: 0, parkMesaj: 'Collision!' });
          return;
        }
        A.ayarla({ parkHasar: yeniHasar, parkMesaj: `Collision! (${yeniHasar}/3)` });
      }
    }

    // Check parking alignment
    const dx = a.x - aktif.nokta[0];
    const dz = a.z - aktif.nokta[1];
    const s = Math.sin(aktif.hedef.yon), c = Math.cos(aktif.hedef.yon);
    const dxLocal = c * dx - s * dz;
    const dzLocal = s * dx + c * dz;
    const aciHata = Math.abs(aciFark(a.yon, aktif.hedef.yon));
    const icinde =
      Math.abs(dxLocal) < aktif.en * 0.45 &&
      Math.abs(dzLocal) < aktif.boy * 0.35 &&
      aciHata < 0.38 &&
      Math.abs(a.hiz) < 0.56;

    if (icinde) {
      I.holdT = Math.min(1.5, I.holdT + dt);
      const oran = I.holdT / 1.5;
      if (Math.abs(oran - I.sonIlerleme) > 0.04 || oran >= 1) {
        I.sonIlerleme = oran;
        A.ayarla({ parkIlerleme: oran });
      }
      if (I.holdT >= 1.5) {
        const yildiz =
          Math.abs(dxLocal) < 0.28 && Math.abs(dzLocal) < 0.42 && aciHata < 0.14 ? 3
          : Math.abs(dxLocal) < 0.48 && Math.abs(dzLocal) < 0.8 && aciHata < 0.25 ? 2
          : 1;
        const etiket = yildiz === 3 ? 'PERFECT PARK!' : yildiz === 2 ? 'GOOD PARK!' : 'PARKED';
        basariSesi();
        I.mesajTimer = 2.6;
        if (A.parkAsama >= hazir.length) {
          oyun.hedef = null;
          fareyiBirak();
          A.ayarla({
            parkYildiz: A.parkYildiz + yildiz,
            parkIlerleme: 0,
            parkDurum: 'tamam',
            parkSure: oyun.zaman,
            parkMesaj: `${etiket} +${yildiz} ⭐`,
          });
        } else {
          A.ayarla({
            parkYildiz: A.parkYildiz + yildiz,
            parkIlerleme: 0,
            parkAsama: A.parkAsama + 1,
            parkMesaj: `${etiket} +${yildiz} ⭐`,
          });
        }
      }
    } else if (I.holdT > 0) {
      I.holdT = 0;
      I.sonIlerleme = 0;
      A.ayarla({ parkIlerleme: 0 });
    }
  });

  if (faz === 'baslik' || parkDurum !== 'suruyor') return null;

  const renk = parkIlerleme > 0 ? '#22c55e' : '#ffcc33';
  const y = yuk(aktif.nokta[0], aktif.nokta[1]) + 0.06;
  const w = aktif.en, l = aktif.boy;

  return (
    <>
      <group position={[aktif.nokta[0], y, aktif.nokta[1]]} rotation={[0, aktif.hedef.yon, 0]}>
        <mesh position={[-w / 2, 0, 0]}><boxGeometry args={[0.14, 0.04, l]} /><meshBasicMaterial color={renk} toneMapped={false} /></mesh>
        <mesh position={[w / 2, 0, 0]}><boxGeometry args={[0.14, 0.04, l]} /><meshBasicMaterial color={renk} toneMapped={false} /></mesh>
        <mesh position={[0, 0, -l / 2]}><boxGeometry args={[w, 0.04, 0.14]} /><meshBasicMaterial color={renk} toneMapped={false} /></mesh>
        <mesh position={[0, 0, l / 2]}><boxGeometry args={[w, 0.04, 0.14]} /><meshBasicMaterial color="#ffffff" toneMapped={false} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
          <planeGeometry args={[w - 0.16, l - 0.16]} />
          <meshBasicMaterial color={renk} transparent opacity={0.14} depthWrite={false} />
        </mesh>
      </group>
      {aktif.koniler.map((k, i) => <Koni key={i} x={k[0]} z={k[1]} />)}
    </>
  );
}
