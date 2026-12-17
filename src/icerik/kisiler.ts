// TALKING STUDENTS (NPCs)
import type { Kisi } from './tipler';

export const kisiler: Kisi[] = [
  {
    ad: 'Guide',
    model: 'female-c',
    yol: [[-141.4, 68], [-126.7, 74.4]],
    soz: 'Welcome! Ten penguins are hidden around campus — can you find them all?',
  },
  {
    ad: 'Mysterious Student',
    model: 'male-b',
    yol: [[56.1, 27.7]],
    soz: 'You found me! Secret code: SILE2026. Now hop in the BMW 320i G20 and race to the Youth Camp!',
  },
  {
    ad: 'Zeynep',
    model: 'female-c',
    yol: [[60.1, 29.7], [64.1, 29.7]],
    soz: "I'm just rushing to class, I don't have the code you're looking for.",
  },
  {
    ad: 'Can',
    model: 'male-d',
    yol: [[52.1, 28.7], [52.1, 33.7]],
    soz: 'The library is so crowded today. Maybe ask the other students.',
  },
];
