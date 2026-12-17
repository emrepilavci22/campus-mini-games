// Parking Master mode: 5 campus parking stages
import type { Yer } from './tipler';

export interface ParkAsamasi {
  id: number;
  ad: string;
  ipucu: string;
  baslangic: { x: number; z: number; yon: number };
  hedef: { yer: Yer; yon: number; en?: number; boy?: number };
}

export const parkGorevleri: ParkAsamasi[] = [
  {
    id: 1,
    ad: 'Library / DK Spot',
    ipucu: 'Drive straight into the bay ahead',
    baslangic: { x: 46.0, z: 32.0, yon: Math.PI / 2 },
    hedef: { yer: [62.0, 31.5], yon: Math.PI / 2, en: 3.0, boy: 5.5 },
  },
  {
    id: 2,
    ad: 'Market Quick Stop',
    ipucu: 'Pull cleanly into the Market front bay',
    baslangic: { x: -124.0, z: 102.0, yon: -Math.PI / 2 },
    hedef: { yer: { bina: 'MARKET' }, yon: -Math.PI / 2, en: 2.9, boy: 5.4 },
  },
  {
    id: 3,
    ad: 'Social Center Lot',
    ipucu: 'Align with the angled Social Center bay',
    baslangic: { x: 208.0, z: 45.0, yon: Math.PI / 2 },
    hedef: { yer: { bina: 'SOSYAL MERKEZ' }, yon: Math.PI / 4, en: 2.9, boy: 5.4 },
  },
  {
    id: 4,
    ad: 'Orange Dorms Bay',
    ipucu: 'Tight entry! Watch the traffic cones',
    baslangic: { x: -14.0, z: 112.0, yon: 0 },
    hedef: { yer: { bina: 'TURUNCU A' }, yon: 0, en: 2.65, boy: 5.15 },
  },
  {
    id: 5,
    ad: 'Sports Hall VIP Spot',
    ipucu: 'Final test: reverse into the VIP bay!',
    baslangic: { x: 164.0, z: -148.0, yon: 0 },
    hedef: { yer: { bina: 'SPOR SALONU' }, yon: Math.PI, en: 2.75, boy: 5.25 },
  },
];
