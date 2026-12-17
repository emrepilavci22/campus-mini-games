// Parking Master mode: 5 campus parking stages aligned on open asphalt roads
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
    ipucu: 'Drive straight into the roadside bay ahead',
    baslangic: { x: 46.0, z: 34.5, yon: Math.PI / 2 },
    hedef: { yer: [68.0, 35.4], yon: Math.PI / 2, en: 3.1, boy: 5.6 },
  },
  {
    id: 2,
    ad: 'Market Quick Stop',
    ipucu: 'Pull cleanly into the Market roadside bay',
    baslangic: { x: -120.0, z: 102.7, yon: -2.12 },
    hedef: { yer: [-138.0, 91.7], yon: -2.12, en: 3.1, boy: 5.6 },
  },
  {
    id: 3,
    ad: 'Social Center Lot',
    ipucu: 'Follow the asphalt road to the Social Center bay',
    baslangic: { x: 199.0, z: 45.4, yon: 2.8 },
    hedef: { yer: [206.0, 25.8], yon: 2.8, en: 3.1, boy: 5.6 },
  },
  {
    id: 4,
    ad: 'Orange Dorms Bay',
    ipucu: 'Park neatly along the Orange Dorms road',
    baslangic: { x: -32.0, z: 105.2, yon: 1.38 },
    hedef: { yer: [-12.0, 108.9], yon: 1.38, en: 3.0, boy: 5.5 },
  },
  {
    id: 5,
    ad: 'Sports Hall VIP Spot',
    ipucu: 'Final test: reverse into the Sports Hall VIP bay!',
    baslangic: { x: 160.0, z: -148.2, yon: 0.4 },
    hedef: { yer: [168.0, -129.2], yon: 0.4 - Math.PI, en: 3.1, boy: 5.6 },
  },
];
