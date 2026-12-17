// Şile Campus Taxi stops and student passenger dialogues
import type { Yer } from './tipler';

export interface TaksiDuragi {
  id: string;
  ad: string;
  yer: Yer;
  populer?: boolean;
}

export const taksiDuraklari: TaksiDuragi[] = [
  { id: 'dmf', ad: 'DMF Building', yer: [-43.6, 92.7] },
  { id: 'dk', ad: 'Library / DK', yer: [56.1, 27.7] },
  { id: 'kamp', ad: 'Youth Camp', yer: [20.4, -374.6], populer: true },
  { id: 'market', ad: 'Market', yer: { bina: 'MARKET' }, populer: true },
  { id: 'bordo', ad: 'Burgundy Dorms', yer: { bina: 'BORDO A' }, populer: true },
  { id: 'senol', ad: 'Şenol Dorm', yer: { bina: 'ŞENOL YURDU' }, populer: true },
  { id: 'mavi', ad: 'Blue Dorms', yer: { bina: 'MAVİ YURT' } },
  { id: 'turuncu', ad: 'Orange Dorms', yer: { bina: 'TURUNCU A' } },
  { id: 'sosyal', ad: 'Social Center', yer: { bina: 'SOSYAL MERKEZ' } },
  { id: 'spor', ad: 'Sports Hall', yer: { bina: 'SPOR SALONU' } },
  { id: 'sfl', ad: 'School of Foreign Languages', yer: { bina: 'SFL' } },
];

export const taksiDiyaloglari: Record<string, string[]> = {
  market: [
    'Hey, can you rush me to the Market outside campus? It closes in 5 minutes!',
    'I need to grab some snacks — quick trip to the Market, please!',
  ],
  bordo: [
    "Just finished class and I'm exhausted. Could you drop me off at Burgundy Dorms?",
    'Burgundy Dorms, please! This backpack weighs a ton.',
  ],
  kamp: [
    "I'm late for my exam, step on it to Youth Camp!",
    'My friends are waiting at Youth Camp — let’s hit the gas!',
  ],
  sosyal: [
    'Just left the Library (DK) — I need to make it to the Social Center!',
    'Club meeting is starting soon, can you take me to the Social Center?',
  ],
  senol: [
    'Could you take me over to Şenol Dorm, please?',
  ],
  mavi: [
    'Drop me off in front of Blue Dorms, please!',
  ],
  turuncu: [
    'Over to Orange Dorms, please — running a bit late!',
  ],
  spor: [
    "Practice is starting! Let's get to the Sports Hall fast!",
  ],
  sfl: [
    'Prep class is about to start — School of Foreign Languages, please!',
  ],
  dmf: [
    'Could you take me to the DMF Building entrance?',
  ],
  dk: [
    'Got a paper due — please drop me off at Library / DK!',
  ],
};

export const TAKSI_MODELLER = ['female-a', 'female-b', 'female-c', 'male-a', 'male-b', 'male-d'];
