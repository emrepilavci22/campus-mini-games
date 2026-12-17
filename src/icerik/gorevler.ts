// QUESTS (Treasure Hunt Mode)
import type { Gorev } from './tipler';

export const gorevler: Gorev[] = [
  {
    ad: 'First Clue of the Lost Map',
    baslangic: [-43.6, 92.7],
    baslangicYazisi: 'Head to the yellow ring in front of DMF Building to get the first clue',
    afis: 'The first clue points to the Library! Find the right student in the crowd',
    hedef: [56.1, 27.7],
    hedefYazisi: 'Go to the light beam in front of Library (DK)',
    odul: 3,
  },
  {
    ad: 'Whisper in the Crowd',
    baslangic: [56.1, 27.7],
    baslangicYazisi: 'Find the student in the crowd who knows the secret code',
    afis: 'You got the code! Now reach Youth Camp in 150 seconds',
    hedef: [20.4, -374.6],
    hedefYazisi: 'Race to the light beam at Youth Camp',
    sure: 150,
    odul: 4,
  },
  {
    ad: 'The Şile Treasure',
    baslangic: [20.4, -374.6],
    baslangicYazisi: 'Step into the final ring in front of the treasure chest',
    afis: 'Congratulations! You found the Şile Treasure',
    hedef: [20.4, -374.6],
    hedefYazisi: 'Unlock the chest at the treasure spot',
    odul: 5,
  },
];
