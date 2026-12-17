// AFİŞ PANOLARI
// Kendi ürettiğiniz görselleri kampüse afiş olarak koyun. Görseli public/ogrenci/ klasörüne kopyalayın,
// sonra buraya bir satır yazın. Alanların anlamı src/icerik/tipler.ts dosyasında, "Afis" başlığının altında yazar.
// Dosya bulunamazsa o pano çizilmez ve tarayıcının konsolunda bir uyarı çıkar; oyun çalışmaya devam eder.
import type { Afis } from './tipler';

export const afisler: Afis[] = [
  { resim: 'dmf_ipucu_afisi.png.jpeg', yer: [-43.6, 92.7], yon: 180, genislik: 6 },
  { resim: 'kutuphane_afisi.png.jpeg', yer: [56.1, 24.5], yon: 180, genislik: 6 },
  { resim: 'hazine_sandigi.png.jpeg', yer: [20.4, -374.6], yon: 180, genislik: 6 },
];
