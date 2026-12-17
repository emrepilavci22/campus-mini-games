// Spor sedan araç (BMW 320i G20 stili): düşük poligonlu, dönen tekerlekler ve M Sport detaylar
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { oyun, useArayuz } from '../durum';

const DUMAN_SAYI = 18;

const RENK_GOVDE = '#16284c'; // metalik koyu lacivert
const RENK_SIYAH = '#12151b'; // M Sport parlak siyah detay
const RENK_CAM = '#17202e';   // koyu camlar
const RENK_JANT = '#262b34';  // koyu jant
const RENK_LASTIK = '#111317';

function Teker({ x, z, refObj }: { x: number; z: number; refObj: (el: THREE.Group | null) => void }) {
  return (
    <group position={[x, 0.36, z]} ref={refObj}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.36, 0.36, 0.24, 16]} />
        <meshLambertMaterial color={RENK_LASTIK} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.23, 0.23, 0.25, 12]} />
        <meshLambertMaterial color={RENK_JANT} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.08, 0.08, 0.26, 8]} />
        <meshLambertMaterial color="#2563eb" />
      </mesh>
    </group>
  );
}

export function Araba() {
  const grup = useRef<THREE.Group>(null);
  const govde = useRef<THREE.Group>(null);
  const onSol = useRef<THREE.Group | null>(null);
  const onSag = useRef<THREE.Group | null>(null);
  const arkaSol = useRef<THREE.Group | null>(null);
  const arkaSag = useRef<THREE.Group | null>(null);
  const donus = useRef(0);
  const gece = useArayuz((s) => s.gece);
  const taksiRenk = useArayuz((s) => s.taksiRenk);
  const oyunModu = useArayuz((s) => s.oyunModu);
  const govdeRenk = oyunModu === 'taksi' && taksiRenk === 'sari' ? '#f4b41a' : RENK_GOVDE;

  const dumanRef = useRef<THREE.InstancedMesh>(null);
  const duman = useMemo(() => ({
    idx: 0,
    timer: 0,
    mat: new THREE.Matrix4(),
    pos: new THREE.Vector3(),
    q: new THREE.Quaternion(),
    sc: new THREE.Vector3(),
    list: Array.from({ length: DUMAN_SAYI }, () => ({ x: 0, y: -999, z: 0, yas: 1, omur: 1 })),
  }), []);

  useFrame((_, dt) => {
    const a = oyun.araba, g = grup.current;
    if (!g) return;
    g.position.set(a.x, a.y, a.z);
    g.rotation.set(a.egim, a.yon, a.yatis, 'YXZ');
    donus.current += (a.hiz * dt) / 0.36;
    for (const t of [onSol.current, onSag.current, arkaSol.current, arkaSag.current]) {
      if (t) t.rotation.x = donus.current;
    }
    if (onSol.current) onSol.current.rotation.y = -a.direksiyon * 0.9;
    if (onSag.current) onSag.current.rotation.y = -a.direksiyon * 0.9;
    if (govde.current) {
      const kaymaYatis = oyunModu === 'drift' ? Math.sign(a.direksiyon) * Math.min(0.08, a.driftAci * 0.0018) : 0;
      govde.current.rotation.z = THREE.MathUtils.lerp(
        govde.current.rotation.z,
        a.direksiyon * Math.min(1, Math.abs(a.hiz) / 14) * 0.07 + kaymaYatis,
        Math.min(1, dt * 6),
      );
    }

    const dm = dumanRef.current;
    if (dm) {
      if (oyunModu === 'drift' && a.driftAci > 14 && Math.hypot(a.vx, a.vz) > 4) {
        duman.timer += dt;
        if (duman.timer >= 0.045) {
          duman.timer = 0;
          const s = Math.sin(a.yon), c = Math.cos(a.yon);
          for (const side of [-0.88, 0.88]) {
            const p = duman.list[duman.idx];
            duman.idx = (duman.idx + 1) % DUMAN_SAYI;
            p.x = a.x + c * side - s * 1.36;
            p.y = a.y + 0.25;
            p.z = a.z - s * side - c * 1.36;
            p.yas = 0;
            p.omur = 0.55;
          }
        }
      }
      for (let i = 0; i < DUMAN_SAYI; i++) {
        const p = duman.list[i];
        if (p.yas < p.omur) {
          p.yas += dt;
          p.y += dt * 0.9;
          const k = 1 - p.yas / p.omur;
          const r = (0.35 + (1 - k) * 0.95) * (k > 0 ? 1 : 0);
          duman.pos.set(p.x, p.y, p.z);
          duman.sc.set(r, r, r);
        } else {
          duman.pos.set(0, -999, 0);
          duman.sc.set(0, 0, 0);
        }
        duman.mat.compose(duman.pos, duman.q, duman.sc);
        dm.setMatrixAt(i, duman.mat);
      }
      dm.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
    <group ref={grup}>
      <group ref={govde}>
        {/* Alt şasi / ana gövde */}
        <mesh position={[0, 0.56, 0]} castShadow>
          <boxGeometry args={[1.86, 0.52, 4.56]} />
          <meshLambertMaterial color={govdeRenk} />
        </mesh>
        {/* Kaput hafif eğim ve ön tampon */}
        <mesh position={[0, 0.64, 1.48]} rotation={[0.06, 0, 0]} castShadow>
          <boxGeometry args={[1.8, 0.24, 1.5]} />
          <meshLambertMaterial color={govdeRenk} />
        </mesh>
        {/* M Sport ön splitter ve yan marşpiyeller */}
        <mesh position={[0, 0.28, 2.26]}>
          <boxGeometry args={[1.84, 0.07, 0.2]} />
          <meshLambertMaterial color={RENK_SIYAH} />
        </mesh>
        {[-0.93, 0.93].map((x) => (
          <mesh key={x} position={[x, 0.31, 0]}>
            <boxGeometry args={[0.06, 0.1, 2.5]} />
            <meshLambertMaterial color={RENK_SIYAH} />
          </mesh>
        ))}

        {/* Kabin ve tavan */}
        <mesh position={[0, 1.04, -0.22]} castShadow>
          <boxGeometry args={[1.56, 0.48, 2.15]} />
          <meshLambertMaterial color={govdeRenk} />
        </mesh>
        {/* Taksi tavan tabelası (sarı-siyah ışıklı) */}
        {oyunModu === 'taksi' && (
          <group position={[0, 1.35, -0.14]}>
            <mesh>
              <boxGeometry args={[0.62, 0.14, 0.22]} />
              <meshBasicMaterial color="#ffd84d" toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.075, 0]}>
              <boxGeometry args={[0.42, 0.02, 0.23]} />
              <meshLambertMaterial color={RENK_SIYAH} />
            </mesh>
            <mesh position={[0, 0, 0.115]}>
              <boxGeometry args={[0.38, 0.05, 0.01]} />
              <meshLambertMaterial color={RENK_SIYAH} />
            </mesh>
          </group>
        )}
        {/* Ön / arka / yan camlar */}
        <mesh position={[0, 1.02, 0.84]} rotation={[-0.48, 0, 0]}>
          <boxGeometry args={[1.48, 0.46, 0.08]} />
          <meshLambertMaterial color={RENK_CAM} />
        </mesh>
        <mesh position={[0, 1.02, -1.28]} rotation={[0.45, 0, 0]}>
          <boxGeometry args={[1.48, 0.46, 0.08]} />
          <meshLambertMaterial color={RENK_CAM} />
        </mesh>
        {[-0.79, 0.79].map((x) => (
          <mesh key={x} position={[x, 1.02, -0.22]}>
            <boxGeometry args={[0.04, 0.36, 1.85]} />
            <meshLambertMaterial color={RENK_CAM} />
          </mesh>
        ))}
        {/* Yan aynalar ve köpekbalığı anten */}
        {[-0.98, 0.98].map((x) => (
          <mesh key={x} position={[x, 0.88, 0.65]}>
            <boxGeometry args={[0.16, 0.1, 0.18]} />
            <meshLambertMaterial color={RENK_SIYAH} />
          </mesh>
        ))}
        <mesh position={[0, 1.31, -0.9]}>
          <boxGeometry args={[0.06, 0.07, 0.18]} />
          <meshLambertMaterial color={RENK_SIYAH} />
        </mesh>

        {/* G20 Çift Böbrek Izgara (Kidney Grille) */}
        {[-0.22, 0.22].map((x) => (
          <mesh key={x} position={[x, 0.56, 2.29]}>
            <boxGeometry args={[0.36, 0.26, 0.04]} />
            <meshLambertMaterial color={RENK_SIYAH} />
          </mesh>
        ))}
        {/* Alt hava girişleri */}
        <mesh position={[0, 0.38, 2.29]}>
          <boxGeometry args={[1.25, 0.14, 0.04]} />
          <meshLambertMaterial color={RENK_SIYAH} />
        </mesh>
        {/* Keskin LED Farlar */}
        {[-0.68, 0.68].map((x) => (
          <mesh key={x} position={[x, 0.6, 2.29]}>
            <boxGeometry args={[0.36, 0.08, 0.04]} />
            <meshBasicMaterial color="#f8fbff" toneMapped={false} />
          </mesh>
        ))}

        {/* Küçük siyah arka spoyler */}
        <mesh position={[0, 0.86, -2.22]}>
          <boxGeometry args={[1.64, 0.05, 0.16]} />
          <meshLambertMaterial color={RENK_SIYAH} />
        </mesh>
        {/* L-şeklinde kırmızı LED stoplar */}
        {[-0.66, 0.66].map((x) => (
          <group key={x} position={[x, 0.65, -2.29]}>
            <mesh>
              <boxGeometry args={[0.38, 0.08, 0.04]} />
              <meshBasicMaterial color="#ef4444" toneMapped={false} />
            </mesh>
            <mesh position={[x > 0 ? 0.15 : -0.15, -0.05, 0]}>
              <boxGeometry args={[0.08, 0.12, 0.04]} />
              <meshBasicMaterial color="#ef4444" toneMapped={false} />
            </mesh>
          </group>
        ))}
        {/* Arka difüzör ve çift egzoz */}
        <mesh position={[0, 0.32, -2.28]}>
          <boxGeometry args={[1.4, 0.14, 0.05]} />
          <meshLambertMaterial color={RENK_SIYAH} />
        </mesh>
        {[-0.48, 0.48].map((x) => (
          <mesh key={x} position={[x, 0.3, -2.31]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.08, 10]} />
            <meshLambertMaterial color="#9ca3af" />
          </mesh>
        ))}
      </group>

      {/* 4 Tekerlek */}
      <Teker x={-0.88} z={1.38} refObj={(el) => { onSol.current = el; }} />
      <Teker x={0.88} z={1.38} refObj={(el) => { onSag.current = el; }} />
      <Teker x={-0.88} z={-1.36} refObj={(el) => { arkaSol.current = el; }} />
      <Teker x={0.88} z={-1.36} refObj={(el) => { arkaSag.current = el; }} />

      {/* Gece far ışığı */}
      {gece && (
        <>
          <mesh position={[0.68, 0.6, 2.34]}><sphereGeometry args={[0.12, 8, 6]} /><meshBasicMaterial color="#fff3c4" toneMapped={false} /></mesh>
          <mesh position={[-0.68, 0.6, 2.34]}><sphereGeometry args={[0.12, 8, 6]} /><meshBasicMaterial color="#fff3c4" toneMapped={false} /></mesh>
        </>
      )}
    </group>
    {oyunModu === 'drift' && (
      <instancedMesh ref={dumanRef} args={[undefined, undefined, DUMAN_SAYI]} frustumCulled={false}>
        <sphereGeometry args={[0.35, 6, 5]} />
        <meshBasicMaterial color="#e2e8f0" transparent opacity={0.42} depthWrite={false} />
      </instancedMesh>
    )}
    </>
  );
}
