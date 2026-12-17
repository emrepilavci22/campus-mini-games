// Drift Challenge levels and marked Drift Zones (car always spawns 32-36m outside, facing the zone)
export interface DriftSeviyesi {
  id: number;
  ad: string;
  hedefSkor: number;
  sure: number;
  baslangic: { x: number; z: number; yon: number };
  zone: { x: number; z: number; r: number };
}

export const driftSeviyeleri: DriftSeviyesi[] = [
  {
    id: 1,
    ad: 'DMF Courtyard Loop',
    hedefSkor: 1000,
    sure: 45,
    baslangic: { x: -56, z: 92, yon: Math.PI / 2 },
    zone: { x: -24, z: 92, r: 20 },
  },
  {
    id: 2,
    ad: 'Library / DK Open Plaza',
    hedefSkor: 2200,
    sure: 50,
    baslangic: { x: 36, z: 32, yon: Math.PI / 2 },
    zone: { x: 68, z: 32, r: 20 },
  },
  {
    id: 3,
    ad: 'Dorms Wide Turn',
    hedefSkor: 3500,
    sure: 55,
    baslangic: { x: -14, z: 102, yon: 0 },
    zone: { x: -14, z: 136, r: 22 },
  },
  {
    id: 4,
    ad: 'Market Parking Area',
    hedefSkor: 5000,
    sure: 60,
    baslangic: { x: -110, z: 102, yon: -Math.PI / 2 },
    zone: { x: -144, z: 102, r: 22 },
  },
  {
    id: 5,
    ad: 'Youth Camp Open Field',
    hedefSkor: 7000,
    sure: 65,
    baslangic: { x: 20, z: -338, yon: Math.PI },
    zone: { x: 20, z: -374, r: 24 },
  },
];

export function driftSeviyeAl(seviye: number): DriftSeviyesi {
  if (seviye <= driftSeviyeleri.length) return driftSeviyeleri[seviye - 1] ?? driftSeviyeleri[0];
  const baz = driftSeviyeleri[(seviye - 1) % driftSeviyeleri.length];
  return {
    id: seviye,
    ad: `${baz.ad} (Pro ${seviye})`,
    hedefSkor: 7000 + (seviye - 5) * 2500,
    sure: 65 + ((seviye - 5) % 3) * 5,
    baslangic: baz.baslangic,
    zone: baz.zone,
  };
}
