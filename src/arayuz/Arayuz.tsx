// Ekran üstü arayüz: başlık ekranı, radar, görev kutusu, afişler, yardım, büyük harita, foto modu
import { useEffect, useState } from 'react';
import { GRAFIK, grafikKaydet, oyun, useArayuz } from '../durum';
import { girdiTemizle, fareyiBirak, tus } from '../oyun/girdi';
import { binalar, kenaraUzaklik, nizamiye, penguenNoktalari } from '../veri';
import { afisler } from '../icerik/afisler';
import { parkGorevleri } from '../icerik/parkGorevleri';
import { driftSeviyeAl } from '../icerik/driftSeviyeleri';
import { basariSesi, sesAcKapat, sesBaslat, sesGece } from '../oyun/ses';

// kendi-fotograflar/ klasöründe ne varsa (klasör yoksa boş): yakındaki binanın polaroid kartı olur
const fotoHam = import.meta.glob('/kendi-fotograflar/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const fotolar: Record<string, string> = {};
for (const [yol, url] of Object.entries(fotoHam)) fotolar[yol.split('/').pop()!.replace(/\.[^.]+$/, '').toLowerCase()] = url;
import { Radar } from './Radar';
import { buyukHarf, gorevAl } from '../oyun/Gorevler';
import { basaDon } from '../oyun/Denetim';
import { BuyukHarita } from './BuyukHarita';
import { PauseMenu } from './PauseMenu';

const sureYaz = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}`;

function oyunaBasla() {
  girdiTemizle();
  sesBaslat();
  const A = useArayuz.getState();
  const aracli = A.oyunModu === 'taksi' || A.oyunModu === 'park' || A.oyunModu === 'drift';
  if (aracli) {
    oyun.arabada = true;
    oyun.oyuncu.gorunur = false;
  }
  if (A.oyunModu === 'park') oyun.zaman = 0;
  A.ayarla({
    faz: 'gecis',
    yardim: A.oyunModu !== 'drift',
    arabada: aracli,
    kasifAdi: A.kasifAdi.trim() || 'Explorer',
    ...(A.oyunModu === 'park' ? { parkAsama: 1, parkHasar: 0, parkYildiz: 0, parkIlerleme: 0, parkDurum: 'suruyor', parkSure: 0, parkMesaj: null } : {}),
    ...(A.oyunModu === 'drift' ? { driftSeviye: 1, driftSkor: 0, driftHedef: 1000, driftCombo: 1, driftAci: 0, driftAnlik: 0, driftKalan: 45, driftAktif: false, driftZoneIcinde: false, driftDeneme: A.driftDeneme + 1, driftDurum: 'onbilgi' } : {}),
  });
  setTimeout(() => { if (useArayuz.getState().yardim) useArayuz.getState().ayarla({ yardim: false }); }, 14000);
}

function Tuslar() {
  useEffect(() => {
    const bas = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        if (e.key === 'Enter' && useArayuz.getState().faz === 'baslik') oyunaBasla();
        return;
      }
      const A = useArayuz.getState();
      if (A.faz === 'baslik') {
        if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab', 'F5', 'F11', 'F12'].includes(e.key)) return;
        if (A.nasil || A.katkilar) { A.ayarla({ nasil: false, katkilar: false }); return; }
        oyunaBasla();
        return;
      }
      if (A.faz !== 'oyun') return;
      if (e.code === 'Escape') {
        if (A.buyukHarita || A.foto || A.yardim || A.afisBuyuk || A.ipucuPencere) {
          A.ayarla({ buyukHarita: false, foto: false, yardim: false, afisBuyuk: false, ipucuPencere: false });
        } else if (A.sandikDurum === 'kapali') {
          const ac = !A.duraklatildi;
          if (ac) { fareyiBirak(); girdiTemizle(); }
          A.ayarla({ duraklatildi: ac });
        }
        return;
      }
      if (A.duraklatildi) return;
      switch (e.code) {
        case 'KeyM': A.ayarla({ buyukHarita: !A.buyukHarita, foto: false, afisBuyuk: false, ipucuPencere: false }); if (!A.buyukHarita) fareyiBirak(); break;
        case 'KeyN': A.ayarla({ gece: !A.gece }); sesGece(!A.gece); break;
        case 'KeyK': { const acik = sesAcKapat(); A.ayarla({ sesAcik: acik }); A.afisGoster({ tur: 'bilgi', ust: 'AUDIO', baslik: acik ? 'ON' : 'OFF' }, 1200); break; }
        case 'KeyP': A.ayarla({ foto: !A.foto, buyukHarita: false, yardim: false, afisBuyuk: false, ipucuPencere: false }); break;
        case 'KeyE': if (A.oyunModu === 'hazine' && A.yakinAfis) A.ayarla({ afisBuyuk: !A.afisBuyuk, buyukHarita: false, foto: false, ipucuPencere: false }); break;
        case 'KeyH': A.ayarla({ yardim: !A.yardim }); break;
        case 'KeyG': { const g = GRAFIK[A.grafik].sonraki; A.ayarla({ grafik: g }); grafikKaydet(g); A.afisGoster({ tur: 'bilgi', ust: 'GRAPHICS', baslik: GRAFIK[g].ad, alt: GRAFIK[g].aciklama }, 1800); break; }
      }
    };
    window.addEventListener('keydown', bas);
    return () => window.removeEventListener('keydown', bas);
  }, []);
  return null;
}

/** Katkılar: harita ve yükseklik verisinin istediği kaynak gösterimi, modeller, yazı tipi, kod */
function Katkilar() {
  const ayarla = useArayuz((s) => s.ayarla);
  return (
    <div className="nasil" onClick={() => ayarla({ katkilar: false })}>
      <div className="nasil-kart katki-kart">
        <h2>Credits</h2>
        <dl>
          <dt>Map</dt>
          <dd>Buildings, roads, gates, and areas: © OpenStreetMap contributors. Data licensed under ODbL 1.0: openstreetmap.org/copyright</dd>
          <dt>Elevation</dt>
          <dd>Mapzen Terrain Tiles (AWS Open Data). Sources: SRTM, GMTED2010 and 3DEP, U.S. Geological Survey; ETOPO1, NOAA; EU-DEM, produced using Copernicus data funded by the European Union. Full attribution list is in CREDITS.md.</dd>
          <dt>Models</dt>
          <dd>Characters: Kenney, "Mini Characters" (CC0). Buildings, trees, penguins, BMW 320i G20 taxi, and audio are procedurally generated.</dd>
          <dt>Font</dt>
          <dd>Barlow Condensed, Jeremy Tribby (SIL Open Font License 1.1)</dd>
          <dt>Code</dt>
          <dd>three.js, React, react-three-fiber, drei, zustand, Vite (MIT). Game code is MIT licensed; see LICENSE and CREDITS.md.</dd>
        </dl>
        <span>Press any key or click to close</span>
      </div>
    </div>
  );
}

const TARZLAR = {
  kadin: [
    { kod: 'a', ad: 'Modern' },
    { kod: 'b', ad: 'Sporty' },
    { kod: 'c', ad: 'Classic' },
  ],
  erkek: [
    { kod: 'a', ad: 'Modern' },
    { kod: 'b', ad: 'Sporty' },
    { kod: 'c', ad: 'Classic' },
  ],
} as const;

const RENKLER = [
  { hex: '#ec4899', ad: 'Pink' },
  { hex: '#18181b', ad: 'Black' },
  { hex: '#9333ea', ad: 'Purple' },
  { hex: '#2563eb', ad: 'Blue' },
  { hex: '#eab308', ad: 'Yellow' },
  { hex: '#16a34a', ad: 'Green' },
];

function Baslik() {
  const nasil = useArayuz((s) => s.nasil);
  const katkilar = useArayuz((s) => s.katkilar);
  const kasifAdi = useArayuz((s) => s.kasifAdi);
  const cinsiyet = useArayuz((s) => s.karakterCinsiyet);
  const modelHam = useArayuz((s) => s.karakterModel);
  const renkHam = useArayuz((s) => s.karakterRenk);
  const oyunModu = useArayuz((s) => s.oyunModu);
  const taksiRenk = useArayuz((s) => s.taksiRenk);
  const ayarla = useArayuz((s) => s.ayarla);
  const hamHarf = modelHam.split('-')[1] ?? 'a';
  const harf = hamHarf === 'a' || hamHarf === 'b' || hamHarf === 'c' ? hamHarf : 'a';
  const model = `${cinsiyet === 'kadin' ? 'female' : 'male'}-${harf}`;
  const renk = RENKLER.some((r) => r.hex === renkHam) ? renkHam : '#2563eb';
  const cinsiyetSec = (c: 'kadin' | 'erkek') => {
    ayarla({ karakterCinsiyet: c, karakterModel: `${c === 'kadin' ? 'female' : 'male'}-${harf}` });
  };
  return (
    <div className="baslik">
      <div className="baslik-golge" />
      <div className="baslik-kart">
        <div className="baslik-ust">ŞİLE · İSTANBUL · 41.169° N, 29.563° E</div>
        <h1>Campus Mini Games</h1>
        <p className="baslik-aciklama">
          {oyunModu === 'taksi'
            ? 'Drive your BMW 320i G20 taxi around Işık University Şile campus, pick up students, and race to the Market or dorms!'
            : oyunModu === 'park'
            ? 'Test your precision! Park the BMW 320i G20 cleanly into tight campus spots.'
            : oyunModu === 'drift'
            ? 'Closed campus course. Pull the handbrake, slide the BMW 320i G20, and beat every level!'
            : 'Follow clues across Işık University Şile campus, find the right student in the crowd, and unlock the hidden treasure.'}
        </p>
        <div className="karakter-cinsiyet" style={{ marginBottom: 12 }}>
          <button type="button" className={oyunModu === 'taksi' ? 'secili' : ''} onClick={(e) => { e.currentTarget.blur(); ayarla({ oyunModu: 'taksi' }); }}>Taxi Mode</button>
          <button type="button" className={oyunModu === 'hazine' ? 'secili' : ''} onClick={(e) => { e.currentTarget.blur(); ayarla({ oyunModu: 'hazine' }); }}>Treasure Hunt</button>
          <button type="button" className={oyunModu === 'park' ? 'secili' : ''} onClick={(e) => { e.currentTarget.blur(); ayarla({ oyunModu: 'park' }); }}>Parking Master</button>
          <button type="button" className={oyunModu === 'drift' ? 'secili' : ''} onClick={(e) => { e.currentTarget.blur(); ayarla({ oyunModu: 'drift' }); }}>Drift Challenge</button>
        </div>
        {oyunModu === 'hazine' && (
          <img className="baslik-onizleme" src={`${import.meta.env.BASE_URL}ogrenci/dmf_ipucu_afisi.png.jpeg`} alt="DMF Clue Poster" />
        )}
        <div className="karakter-tasarla">
          <div className="karakter-baslik">CUSTOMIZE CHARACTER</div>
          <input
            className="baslik-isim"
            type="text"
            maxLength={24}
            value={kasifAdi}
            onChange={(e) => ayarla({ kasifAdi: e.target.value })}
            onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') oyunaBasla(); }}
            onMouseDown={(e) => e.stopPropagation()}
            placeholder="Your name, Explorer?"
            aria-label="Player name"
          />
          <div className="karakter-cinsiyet">
            <button type="button" className={cinsiyet === 'kadin' ? 'secili' : ''} onClick={(e) => { e.currentTarget.blur(); cinsiyetSec('kadin'); }}>Female</button>
            <button type="button" className={cinsiyet === 'erkek' ? 'secili' : ''} onClick={(e) => { e.currentTarget.blur(); cinsiyetSec('erkek'); }}>Male</button>
          </div>
          <div className="karakter-tarzlar">
            {TARZLAR[cinsiyet].map((t) => {
              const kod = `${cinsiyet === 'kadin' ? 'female' : 'male'}-${t.kod}`;
              return (
                <button
                  key={kod}
                  type="button"
                  className={`tarz-kart ${model === kod ? 'secili' : ''}`}
                  onClick={(e) => { e.currentTarget.blur(); ayarla({ karakterModel: kod }); }}
                >
                  {t.ad}
                </button>
              );
            })}
          </div>
          <div className="karakter-renkler">
            {RENKLER.map((r) => (
              <button
                key={r.hex}
                type="button"
                title={r.ad}
                aria-label={r.ad}
                className={`renk-top ${renk === r.hex ? 'secili' : ''}`}
                style={{ background: r.hex }}
                onClick={(e) => { e.currentTarget.blur(); ayarla({ karakterRenk: r.hex }); }}
              />
            ))}
          </div>
          {oyunModu === 'taksi' && (
            <div className="karakter-cinsiyet" style={{ marginTop: 10, marginBottom: 0 }}>
              <button type="button" className={taksiRenk === 'sari' ? 'secili' : ''} onClick={(e) => { e.currentTarget.blur(); ayarla({ taksiRenk: 'sari' }); }}>Taxi Yellow</button>
              <button type="button" className={taksiRenk === 'lacivert' ? 'secili' : ''} onClick={(e) => { e.currentTarget.blur(); ayarla({ taksiRenk: 'lacivert' }); }}>Dark Navy</button>
            </div>
          )}
        </div>
        <button className="baslik-basla" onClick={() => oyunaBasla()}>Start Game</button>
        <div className="baslik-kutular">
          <div className="baslik-kutu"><kbd>WASD</kbd><span>Move / Drive</span></div>
          <div className="baslik-kutu"><kbd>Shift</kbd><span>Sprint / Sport</span></div>
          <div className="baslik-kutu"><kbd>F / E</kbd><span>Car / Clues</span></div>
        </div>
      </div>
      <button className="nasil-dugme katki-dugme" onClick={(e) => { e.stopPropagation(); (e.currentTarget as HTMLButtonElement).blur(); ayarla({ katkilar: true }); }}>Credits</button>
      <button className="nasil-dugme" onClick={(e) => { e.stopPropagation(); (e.currentTarget as HTMLButtonElement).blur(); ayarla({ nasil: true }); }}>How it was made</button>
      {nasil && (
        <div className="nasil" onClick={() => ayarla({ nasil: false })}>
          <div className="nasil-kart">
            <h2>How it was made</h2>
            <ol>
              <li>This game was built with AI coding prompts and procedural 3D generation.</li>
              <li>Campus buildings, roads, and gates are generated from OpenStreetMap data.</li>
              <li>Hills and terrain come from real elevation data (Mapzen Terrain Tiles; SRTM, EU-DEM).</li>
              <li>Character models use CC0 assets (Kenney); the BMW 320i G20 taxi and UI were built in code.</li>
            </ol>
            {fotolar.genel && <img className="nasil-foto" src={fotolar.genel} alt="Campus" />}
            <span>Press any key or click to close</span>
          </div>
        </div>
      )}
      {katkilar && <Katkilar />}
    </div>
  );
}

function Afis() {
  const afis = useArayuz((s) => s.afis);
  if (!afis) return null;
  return (
    <div key={afis.n} className={`afis afis-${afis.tur}`}>
      <div className="afis-ust">{afis.ust}</div>
      <div className="afis-baslik">{afis.baslik}</div>
      {afis.alt && <div className="afis-alt">{afis.alt}</div>}
    </div>
  );
}

function GorevKutusu() {
  const oyunModu = useArayuz((s) => s.oyunModu);
  const taksiKasa = useArayuz((s) => s.taksiKasa);
  const taksiYolcuSayisi = useArayuz((s) => s.taksiYolcuSayisi);
  const taksiYildizToplam = useArayuz((s) => s.taksiYildizToplam);
  const taksiAsama = useArayuz((s) => s.taksiAsama);
  const taksiAlisAd = useArayuz((s) => s.taksiAlisAd);
  const taksiVarisAd = useArayuz((s) => s.taksiVarisAd);
  const taksiKalan = useArayuz((s) => s.taksiKalan);
  const taksiMesaj = useArayuz((s) => s.taksiMesaj);
  const parkAsama = useArayuz((s) => s.parkAsama);
  const parkHasar = useArayuz((s) => s.parkHasar);
  const parkYildiz = useArayuz((s) => s.parkYildiz);
  const parkMesaj = useArayuz((s) => s.parkMesaj);
  const parkDurum = useArayuz((s) => s.parkDurum);
  const driftSeviye = useArayuz((s) => s.driftSeviye);
  const driftSkor = useArayuz((s) => s.driftSkor);
  const driftHedef = useArayuz((s) => s.driftHedef);
  const driftCombo = useArayuz((s) => s.driftCombo);
  const driftKalan = useArayuz((s) => s.driftKalan);
  const driftZoneIcinde = useArayuz((s) => s.driftZoneIcinde);
  const no = useArayuz((s) => s.gorevNo);
  const durum = useArayuz((s) => s.gorevDurum);
  const asama = useArayuz((s) => s.gorevAsama);
  const kalan = useArayuz((s) => s.kalan);
  const penguen = useArayuz((s) => s.penguen);
  const akts = useArayuz((s) => s.akts);
  const ipucuPencere = useArayuz((s) => s.ipucuPencere);
  const ayarla = useArayuz((s) => s.ayarla);
  const [mesafe, setMesafe] = useState<number | null>(null);
  const [parkZaman, setParkZaman] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      if (useArayuz.getState().oyunModu === 'park') setParkZaman(oyun.zaman);
      if (!oyun.hedef) { setMesafe(null); return; }
      const o = oyun.arabada ? oyun.araba : oyun.oyuncu;
      setMesafe(Math.round(Math.hypot(o.x - oyun.hedef.x, o.z - oyun.hedef.z)));
    }, 150);
    return () => clearInterval(id);
  }, []);

  if (oyunModu === 'drift') {
    const st = driftSeviyeAl(driftSeviye);
    return (
      <>
        <div className="ust-panel">
          <div className="cip"><span>LEVEL</span><b>{driftSeviye}</b></div>
          <div className="gorev">
            <div className="gorev-ust">{buyukHarf(st.ad)}</div>
            <div className="gorev-metin">Target: {driftHedef.toLocaleString()} pts</div>
          </div>
          <div className="cip"><span>DRIFT SCORE</span><b>{driftSkor.toLocaleString()}</b></div>
          <div className={`cip ${driftCombo >= 3 ? 'mesafe-kart' : ''}`}><span>COMBO</span><b>x{driftCombo}</b></div>
          <div className="cip mesafe-kart">
            <span>DISTANCE</span>
            <b>{mesafe !== null ? `${mesafe} m` : '—'}</b>
          </div>
          <div className={`cip sure-kart ${driftKalan < 10 ? 'sayac-az' : ''}`}>
            <span>TIME LEFT</span>
            <b>{sureYaz(driftKalan)}</b>
          </div>
        </div>
        {driftZoneIcinde && <div className="taksi-mesaj" style={{ borderColor: '#22c55e', color: '#4ade80' }}>IN DRIFT ZONE (2x)</div>}
      </>
    );
  }

  if (oyunModu === 'park') {
    const st = parkGorevleri[parkAsama - 1] ?? parkGorevleri[0];
    return (
      <>
        <div className="ust-panel">
          <div className="cip"><span>SPOT</span><b>{parkAsama}/{parkGorevleri.length}</b></div>
          <div className="cip sure-kart"><span>TIME</span><b>{sureYaz(parkDurum === 'suruyor' ? parkZaman : useArayuz.getState().parkSure)}</b></div>
          <div className={`cip ${parkHasar >= 2 ? 'sayac-az' : ''}`}><span>DAMAGE</span><b>{parkHasar}/3</b></div>
          <div className="cip"><span>STARS</span><b>{parkYildiz} ⭐</b></div>
          <div className="gorev">
            <div className="gorev-ust">{buyukHarf(st.ad)}</div>
            <div className="gorev-metin">{st.ipucu}</div>
          </div>
          <div className="cip mesafe-kart">
            <span>DISTANCE</span>
            <b>{mesafe !== null ? `${mesafe} m` : '—'}</b>
          </div>
        </div>
        {parkMesaj && <div className="taksi-mesaj">{parkMesaj}</div>}
      </>
    );
  }

  if (oyunModu === 'taksi') {
    const ort = taksiYolcuSayisi > 0 ? (taksiYildizToplam / taksiYolcuSayisi).toFixed(1) : '—';
    const baslik = taksiAsama === 'bekliyor' ? 'PASSENGER WAITING' : taksiAsama === 'aldi' ? `DROP OFF: ${buyukHarf(taksiVarisAd)}` : 'NEXT DISPATCH';
    const metin = taksiAsama === 'bekliyor'
      ? `Pick up passenger at ${taksiAlisAd}`
      : taksiAsama === 'aldi'
      ? 'Drop off passenger before time runs out'
      : 'Waiting for next passenger call...';
    return (
      <>
        <div className="ust-panel">
          <div className="cip"><span>FARE</span><b>{taksiKasa} ₺</b></div>
          <div className="cip"><span>RATING</span><b>{ort} ⭐</b></div>
          <div className="cip"><span>PASSENGERS</span><b>{taksiYolcuSayisi}</b></div>
          <div className="gorev">
            <div className="gorev-ust">{baslik}</div>
            <div className="gorev-metin">{metin}</div>
          </div>
          <div className="cip mesafe-kart">
            <span>DISTANCE</span>
            <b>{mesafe !== null ? `${mesafe} m` : '—'}</b>
          </div>
          <div className={`cip sure-kart ${taksiAsama === 'aldi' && taksiKalan < 10 ? 'sayac-az' : ''}`}>
            <span>TIME</span>
            <b>{taksiAsama === 'aldi' ? sureYaz(taksiKalan) : '—'}</b>
          </div>
        </div>
        {taksiMesaj && <div className="taksi-mesaj">{taksiMesaj}</div>}
      </>
    );
  }

  // görevlerin yazıları src/icerik/gorevler.ts dosyasından gelir
  const h = gorevAl(no);
  let ust = '', metin = '';
  if (h) {
    ust = `QUEST ${no} · ${buyukHarf(h.g.ad)}`;
    metin = durum === 'bekliyor' ? h.g.baslangicYazisi ?? 'Walk to the yellow ring'
      : durum === 'basarisiz' ? "Time's up. Press R to retry"
      : durum === 'tamam' ? 'Completed'
      : asama === 0 && h.g.ugrak ? h.g.ugrak.yazi
      : h.g.hedefYazisi ?? 'Go to the light beam';
  } else {
    ust = 'FREE ROAM';
    metin = 'All quests done! Explore campus and find penguins';
  }
  const sureVar = !!h?.g.sure && durum === 'suruyor';
  return (
    <div className="ust-panel">
      <div className="gorev">
        <div className="gorev-ust">{ust}</div>
        <div className="gorev-metin">{metin}</div>
      </div>
      <div className={`cip sure-kart ${sureVar && kalan < 10 ? 'sayac-az' : ''}`}>
        <span>TIME</span>
        <b>{sureVar ? sureYaz(kalan) : 'UNLIMITED'}</b>
      </div>
      <div className="cip"><span>CREDITS</span><b>{akts}</b></div>
      <div className="cip mesafe-kart">
        <span>DISTANCE</span>
        <b>{mesafe !== null ? `${mesafe} m` : '—'}</b>
      </div>
      <div className="cip"><span>PENGUINS</span><b>{penguen}<i>/{penguenNoktalari.length}</i></b></div>
      <button
        className={`ipucu-dugme ${ipucuPencere ? 'ipucu-dugme-acik' : ''}`}
        onClick={(e) => { e.currentTarget.blur(); ayarla({ ipucuPencere: !ipucuPencere, afisBuyuk: false, buyukHarita: false }); }}
      >
        Clues
      </button>
    </div>
  );
}

function Hiz() {
  const oyunModu = useArayuz((s) => s.oyunModu);
  const driftAktif = useArayuz((s) => s.driftAktif);
  const driftAci = useArayuz((s) => s.driftAci);
  const driftAnlik = useArayuz((s) => s.driftAnlik);
  const driftCombo = useArayuz((s) => s.driftCombo);
  const [veri, setVeri] = useState({ hiz: 0, spor: false, elFreni: false });
  useEffect(() => {
    const id = setInterval(() => setVeri({
      hiz: Math.round(Math.abs(oyun.araba.hiz) * 3.6),
      spor: tus('ShiftLeft', 'ShiftRight'),
      elFreni: tus('Space'),
    }), 120);
    return () => clearInterval(id);
  }, []);
  return (
    <>
      {oyunModu === 'drift' && (driftAktif || driftAnlik > 0) && (
        <div className="drift-canli">
          <span className="drift-rozet">+DRIFT {driftAci}°</span>
          <b>+{driftAnlik.toLocaleString()}</b>
          <em>x{driftCombo}</em>
        </div>
      )}
      <div className={`hiz ${veri.spor ? 'hiz-spor' : ''} ${oyunModu === 'drift' && driftAktif ? 'hiz-drift' : ''}`}>
        <b>{veri.hiz}</b>
        <span>km/h</span>
        {oyunModu === 'drift' && veri.elFreni && <em>HANDBRAKE</em>}
        {!(oyunModu === 'drift' && veri.elFreni) && veri.spor && <em>SPORT</em>}
      </div>
    </>
  );
}

function Fps() {
  const [f, setF] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setF(Math.round(oyun.fps)), 500);
    return () => clearInterval(id);
  }, []);
  return <>{f}</>;
}

/** Oyuncunun yeri, x ve z (metre). src/icerik/ dosyalarına yer yazarken bu sayılar kullanılır. */
function Konum() {
  const oku = () => { const o = oyun.arabada ? oyun.araba : oyun.oyuncu; return `[${o.x.toFixed(1)}, ${o.z.toFixed(1)}]`; };
  const [k, setK] = useState(oku);
  useEffect(() => {
    const id = setInterval(() => setK(oku()), 250);
    return () => clearInterval(id);
  }, []);
  return <div className="yardim-konum">Position (x, z): <b>{k}</b></div>;
}

function Konusma() {
  const k = useArayuz((s) => s.konusma);
  if (!k) return null;
  return <div key={k.soz} className="konusma"><b>{k.ad}</b>{k.soz}</div>;
}

function Yardim() {
  const grafik = useArayuz((s) => s.grafik);
  return (
    <div className="yardim">
      <h3>CONTROLS</h3>
      <dl>
        <dt>W A S D / Arrows</dt><dd>walk / drive</dd>
        <dt>Mouse</dt><dd>camera (click screen first)</dd>
        <dt>Shift</dt><dd>sprint / sport mode</dd>
        <dt>Space</dt><dd>jump / handbrake</dd>
        <dt>F</dt><dd>enter / exit vehicle</dd>
        <dt>E</dt><dd>inspect nearby poster</dd>
        <dt>M</dt><dd>full map</dd>
        <dt>N</dt><dd>day / night</dd>
        <dt>P</dt><dd>photo mode (Enter: save)</dd>
        <dt>G</dt><dd>graphics: low, normal, high</dd>
        <dt>K</dt><dd>mute / unmute audio</dd>
        <dt>R</dt><dd>reset to gate</dd>
        <dt>H</dt><dd>toggle this card</dd>
      </dl>
      <Konum />
      <div className="yardim-fps"><Fps /> fps · graphics: {GRAFIK[grafik].ad.toLowerCase()}</div>
    </div>
  );
}

/** Yakındaki binanın adı; fotoğrafı varsa "polaroid" kart olarak */
function YerKarti() {
  const [yer, setYer] = useState<null | { ad: string; foto?: string }>(null);
  useEffect(() => {
    const yerler = binalar.filter((b) => b.ad && b.tur !== 'nizamiye');
    const id = setInterval(() => {
      const o = oyun.arabada ? oyun.araba : oyun.oyuncu;
      let bulunan: null | { ad: string; foto?: string } = null, en = Infinity;
      if (Math.hypot(o.x - nizamiye.x, o.z - nizamiye.z) < 34) { bulunan = { ad: 'Nizamiye', foto: fotolar.nizamiye }; en = 0; }
      for (const b of yerler) {
        if (Math.hypot(o.x - b.merkez[0], o.z - b.merkez[1]) > 120) continue;
        const buyuk = b.tur === 'akademik' || b.tur === 'dk';
        const u = kenaraUzaklik(o.x, o.z, b.poly);
        if (u < (buyuk ? 24 : 11) && u < en) { en = u; bulunan = { ad: b.ad, foto: fotolar[b.etiket.toLowerCase()] }; }
      }
      setYer((eski) => (eski?.ad === bulunan?.ad ? eski : bulunan));
    }, 350);
    return () => clearInterval(id);
  }, []);
  if (!yer) return null;
  return yer.foto ? (
    <div key={yer.ad} className="polaroid">
      <img src={yer.foto} alt={yer.ad} />
      <div className="polaroid-ad">{yer.ad}</div>
    </div>
  ) : (
    <div key={yer.ad} className="yer-adi">{yer.ad}</div>
  );
}

/** Yakındaki afişe (6 m) gelince sağda net kart gösterir; E tuşuyla tam ekran büyütülür */
function AfisKarti() {
  const oyunModu = useArayuz((s) => s.oyunModu);
  const yakinAfis = useArayuz((s) => s.yakinAfis);
  const afisBuyuk = useArayuz((s) => s.afisBuyuk);
  const ayarla = useArayuz((s) => s.ayarla);
  useEffect(() => {
    if (oyunModu !== 'hazine') {
      const A = useArayuz.getState();
      if (A.yakinAfis || A.afisBuyuk) A.ayarla({ yakinAfis: null, afisBuyuk: false });
      return;
    }
    const id = setInterval(() => {
      const o = oyun.arabada ? oyun.araba : oyun.oyuncu;
      const A = useArayuz.getState();
      const sinir = A.konusma ? 10 : 6;
      let bulunan: string | null = null, en = sinir;
      for (const a of afisler) {
        const u = Math.hypot(o.x - a.yer[0], o.z - a.yer[1]);
        if (u < en) { en = u; bulunan = a.resim; }
      }
      if (A.yakinAfis !== bulunan) {
        const guncel: Partial<ReturnType<typeof useArayuz.getState>> = {
          yakinAfis: bulunan,
          ...(bulunan ? {} : { afisBuyuk: false }),
        };
        if (bulunan && !A.gorulenAfisler.includes(bulunan)) {
          guncel.gorulenAfisler = [...A.gorulenAfisler, bulunan];
        }
        A.ayarla(guncel);
      }
    }, 250);
    return () => clearInterval(id);
  }, [oyunModu]);
  if (oyunModu !== 'hazine' || !yakinAfis) return null;
  const src = `${import.meta.env.BASE_URL}ogrenci/${yakinAfis}`;
  if (afisBuyuk) {
    return (
      <div className="afis-buyuk" onClick={() => ayarla({ afisBuyuk: false })}>
        <img src={src} alt="Poster" />
        <span>Press <kbd>E</kbd> or <kbd>Esc</kbd> to close</span>
      </div>
    );
  }
  return (
    <div className="afis-kart" onClick={() => ayarla({ afisBuyuk: true })}>
      <img src={src} alt="Poster" />
      <div className="afis-kart-ipucu"><kbd>E</kbd> Enlarge</div>
    </div>
  );
}

const afisAdi = (resim: string) =>
  resim.replace(/(\.[^.]+)+$/, '').replace(/[_-]+/g, ' ').toLocaleUpperCase('tr');

function IpucuPenceresi() {
  const acik = useArayuz((s) => s.ipucuPencere);
  const gorulenAfisler = useArayuz((s) => s.gorulenAfisler);
  const gizliSifre = useArayuz((s) => s.gizliSifre);
  const konusma = useArayuz((s) => s.konusma);
  const ayarla = useArayuz((s) => s.ayarla);
  useEffect(() => {
    if (konusma?.soz.includes('SILE2026') && gizliSifre !== 'SILE2026') {
      ayarla({ gizliSifre: 'SILE2026' });
    }
  }, [konusma, gizliSifre, ayarla]);
  if (!acik) return null;
  return (
    <div className="ipucu-pencere" onClick={() => ayarla({ ipucuPencere: false })}>
      <div className="ipucu-kart" onClick={(e) => e.stopPropagation()}>
        <div className="ipucu-baslik">
          <h3>CLUES NOTEBOOK</h3>
          <button className="ipucu-kapat" onClick={() => ayarla({ ipucuPencere: false })} aria-label="Close">×</button>
        </div>
        <div className="ipucu-bolum">
          <div className="ipucu-etiket">SECRET CODE</div>
          <div className={`ipucu-sifre ${gizliSifre ? 'ipucu-sifre-var' : ''}`}>
            {gizliSifre ?? 'Not discovered yet (ask the crowd near Library / DK)'}
          </div>
        </div>
        <div className="ipucu-bolum">
          <div className="ipucu-etiket">DISCOVERED POSTERS ({gorulenAfisler.length})</div>
          {gorulenAfisler.length === 0 ? (
            <div className="ipucu-bos">You haven&apos;t inspected any posters yet.</div>
          ) : (
            <div className="ipucu-liste">
              {gorulenAfisler.map((r) => (
                <div key={r} className="ipucu-oge" onClick={() => ayarla({ yakinAfis: r, afisBuyuk: true, ipucuPencere: false })}>
                  <img src={`${import.meta.env.BASE_URL}ogrenci/${r}`} alt={afisAdi(r)} />
                  <span>{afisAdi(r)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const sureBicim = (s: number) => {
  const dk = Math.floor(s / 60);
  const sn = Math.floor(s % 60);
  return dk > 0 ? `${dk}m ${sn}s` : `${sn}s`;
};

const KONFETI = Array.from({ length: 28 }, (_, i) => i);

function HazineSandigiPenceresi() {
  const sandikDurum = useArayuz((s) => s.sandikDurum);
  const kasifAdi = useArayuz((s) => s.kasifAdi);
  const akts = useArayuz((s) => s.akts);
  const bitirmeSuresi = useArayuz((s) => s.bitirmeSuresi);
  const gorevNo = useArayuz((s) => s.gorevNo);
  const ayarla = useArayuz((s) => s.ayarla);
  const [sifre, setSifre] = useState('');
  const [hata, setHata] = useState('');
  if (sandikDurum === 'kapali') return null;

  const kontrolEt = (e: React.FormEvent) => {
    e.preventDefault();
    const temiz = sifre.trim().toLocaleUpperCase('tr').replace(/İ/g, 'I');
    if (temiz === 'SILE2026' || temiz === 'ŞILE2026') {
      const odul = gorevAl(gorevNo)?.g.odul ?? 5;
      oyun.hedef = null;
      basariSesi();
      setHata('');
      ayarla({
        sandikDurum: 'acik',
        bitirmeSuresi: oyun.zaman,
        gorevDurum: 'tamam',
        akts: akts + odul,
      });
    } else {
      setHata('Wrong code! Find the Mysterious Student at the Library (DK) to get the secret code.');
    }
  };

  if (sandikDurum === 'kilitli') {
    return (
      <div className="sandik-pencere">
        <form className="sandik-kart" onSubmit={kontrolEt}>
          <div className="baslik-ust">FINAL STAGE · YOUTH CAMP</div>
          <h2>Unlock the Treasure Chest</h2>
          <p className="sandik-aciklama">Enter the secret code you learned from the Mysterious Student at the Library (DK).</p>
          <input
            className="baslik-isim sandik-girdi"
            type="text"
            autoFocus
            value={sifre}
            onChange={(e) => { setSifre(e.target.value); if (hata) setHata(''); }}
            onKeyDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            onFocus={(e) => e.stopPropagation()}
            placeholder="Enter secret code..."
            aria-label="Secret code"
          />
          {hata && <div className="sandik-hata">{hata}</div>}
          <button type="submit" className="baslik-basla">Unlock Chest</button>
        </form>
      </div>
    );
  }

  const isim = kasifAdi.trim() || 'Explorer';
  const taksiModunaGec = () => {
    girdiTemizle();
    basaDon();
    oyun.arabada = true;
    oyun.oyuncu.gorunur = false;
    ayarla({
      oyunModu: 'taksi',
      arabada: true,
      sandikDurum: 'kapali',
      duraklatildi: false,
      konusma: null,
      afis: null,
    });
  };

  return (
    <div className="sandik-pencere">
      <div className="konfeti-alan" aria-hidden="true">
        {KONFETI.map((i) => (
          <i
            key={i}
            className="konfeti"
            style={{
              left: `${(i * 37) % 100}%`,
              animationDelay: `${(i % 7) * 0.18}s`,
              animationDuration: `${2.4 + (i % 5) * 0.35}s`,
              background: ['#ffcc33', '#e2553a', '#38bdf8', '#4ade80', '#f7f0e1'][i % 5],
            }}
          />
        ))}
      </div>
      <div className="sandik-kart sandik-zafer">
        <div className="baslik-ust">TREASURE FOUND</div>
        <h2>Congratulations, {isim}!</h2>
        <img className="sandik-gorsel" src={`${import.meta.env.BASE_URL}ogrenci/hazine_sandigi.png.jpeg`} alt="Şile Treasure Chest" />
        <div className="sandik-oduller">
          <div className="sandik-odul">🏆 Valedictorian <span>Top of the Class / 1st Place</span></div>
          <div className="sandik-odul">🎓 4.0 GPA <span>Perfect Academic Standing</span></div>
          <div className="sandik-odul">💵 $500,000 Cash Prize <span>Grand Treasure Reward</span></div>
        </div>
        <div className="sandik-ozet">
          <div className="sandik-istat"><span>TOTAL CREDITS</span><b>{akts}</b></div>
          <div className="sandik-istat"><span>TOTAL TIME</span><b>{sureBicim(bitirmeSuresi)}</b></div>
        </div>
        <div className="sandik-butonlar">
          <button className="baslik-basla" onClick={() => location.reload()}>Play Again</button>
          <button className="pause-dugme" onClick={taksiModunaGec}>Switch to Taxi Mode</button>
        </div>
      </div>
    </div>
  );
}

function ParkBitisPenceresi() {
  const parkDurum = useArayuz((s) => s.parkDurum);
  const parkIlerleme = useArayuz((s) => s.parkIlerleme);
  const parkYildiz = useArayuz((s) => s.parkYildiz);
  const parkHasar = useArayuz((s) => s.parkHasar);
  const parkSure = useArayuz((s) => s.parkSure);
  const ayarla = useArayuz((s) => s.ayarla);

  const tekrarOyna = () => {
    girdiTemizle();
    basaDon();
    oyun.arabada = true;
    oyun.oyuncu.gorunur = false;
    oyun.zaman = 0;
    ayarla({
      arabada: true,
      parkAsama: 1,
      parkHasar: 0,
      parkYildiz: 0,
      parkIlerleme: 0,
      parkDurum: 'suruyor',
      parkSure: 0,
      parkMesaj: null,
    });
  };

  const anaMenu = () => {
    girdiTemizle();
    basaDon();
    ayarla({ faz: 'baslik', duraklatildi: false, parkDurum: 'suruyor', parkIlerleme: 0 });
  };

  if (parkDurum === 'suruyor') {
    if (parkIlerleme <= 0) return null;
    return (
      <div className="park-hold">
        <span>HOLD TO PARK...</span>
        <div className="park-bar"><i style={{ width: `${Math.round(parkIlerleme * 100)}%` }} /></div>
      </div>
    );
  }

  return (
    <div className="sandik-pencere">
      {parkDurum === 'tamam' && (
        <div className="konfeti-alan" aria-hidden="true">
          {KONFETI.map((i) => (
            <i
              key={i}
              className="konfeti"
              style={{
                left: `${(i * 37) % 100}%`,
                animationDelay: `${(i % 7) * 0.18}s`,
                animationDuration: `${2.4 + (i % 5) * 0.35}s`,
                background: ['#ffcc33', '#e2553a', '#38bdf8', '#4ade80', '#f7f0e1'][i % 5],
              }}
            />
          ))}
        </div>
      )}
      <div className="sandik-kart">
        <div className="baslik-ust">PARKING MASTER</div>
        <h2>{parkDurum === 'tamam' ? 'Parking Master Complete!' : 'Too Many Hits! Try Again'}</h2>
        <div className="sandik-ozet" style={{ marginTop: 14 }}>
          <div className="sandik-istat"><span>TOTAL TIME</span><b>{sureBicim(parkDurum === 'tamam' ? parkSure : oyun.zaman)}</b></div>
          <div className="sandik-istat"><span>STARS</span><b>{parkYildiz} / 15 ⭐</b></div>
        </div>
        <div className="sandik-istat" style={{ marginBottom: 16 }}>
          <span>COLLISIONS</span><b>{parkHasar} / 3</b>
        </div>
        <div className="sandik-butonlar">
          <button className="baslik-basla" onClick={tekrarOyna}>Play Again</button>
          <button className="pause-dugme" onClick={anaMenu}>Main Menu</button>
        </div>
      </div>
    </div>
  );
}

function DriftPenceresi() {
  const driftDurum = useArayuz((s) => s.driftDurum);
  const driftSeviye = useArayuz((s) => s.driftSeviye);
  const driftSkor = useArayuz((s) => s.driftSkor);
  const driftHedef = useArayuz((s) => s.driftHedef);
  const ayarla = useArayuz((s) => s.ayarla);

  if (driftDurum === 'suruyor') return null;

  const anaMenu = () => {
    girdiTemizle();
    basaDon();
    ayarla({ faz: 'baslik', duraklatildi: false, driftDurum: 'onbilgi' });
  };

  if (driftDurum === 'onbilgi') {
    return (
      <div className="sandik-pencere">
        <div className="sandik-kart">
          <div className="baslik-ust">DRIFT CHALLENGE</div>
          <h2>Closed Course Event</h2>
          <p className="sandik-aciklama">
            This drift event is held on a fully closed campus map with zero pedestrians or bystanders for maximum safety.
          </p>
          <div className="sandik-istat" style={{ marginBottom: 16 }}>
            <span>CONTROLS</span>
            <b style={{ fontSize: 16, fontStyle: 'normal' }}>WASD: Drive | SPACE: Handbrake Drift | SHIFT: Sport Power</b>
          </div>
          <button
            className="baslik-basla"
            onClick={() => { girdiTemizle(); ayarla({ driftDurum: 'suruyor' }); }}
          >
            Start Level 1
          </button>
        </div>
      </div>
    );
  }

  const sonrakiSeviye = () => {
    const yeni = driftSeviye + 1;
    const st = driftSeviyeAl(yeni);
    girdiTemizle();
    ayarla({
      driftSeviye: yeni,
      driftSkor: 0,
      driftHedef: st.hedefSkor,
      driftCombo: 1,
      driftAci: 0,
      driftAnlik: 0,
      driftKalan: st.sure,
      driftAktif: false,
      driftDurum: 'suruyor',
    });
  };

  const tekrarDene = () => {
    const st = driftSeviyeAl(driftSeviye);
    const deneme = useArayuz.getState().driftDeneme + 1;
    girdiTemizle();
    ayarla({
      driftSkor: 0,
      driftHedef: st.hedefSkor,
      driftCombo: 1,
      driftAci: 0,
      driftAnlik: 0,
      driftKalan: st.sure,
      driftAktif: false,
      driftZoneIcinde: false,
      driftDeneme: deneme,
      driftDurum: 'suruyor',
    });
  };

  return (
    <div className="sandik-pencere">
      {driftDurum === 'seviyeTamam' && (
        <div className="konfeti-alan" aria-hidden="true">
          {KONFETI.map((i) => (
            <i
              key={i}
              className="konfeti"
              style={{
                left: `${(i * 37) % 100}%`,
                animationDelay: `${(i % 7) * 0.18}s`,
                animationDuration: `${2.4 + (i % 5) * 0.35}s`,
                background: ['#ffcc33', '#e2553a', '#38bdf8', '#4ade80', '#f7f0e1'][i % 5],
              }}
            />
          ))}
        </div>
      )}
      <div className="sandik-kart">
        <div className="baslik-ust">LEVEL {driftSeviye} · {buyukHarf(driftSeviyeAl(driftSeviye).ad)}</div>
        <h2>{driftDurum === 'seviyeTamam' ? 'Level Complete!' : "Time's Up!"}</h2>
        <div className="sandik-ozet" style={{ marginTop: 14 }}>
          <div className="sandik-istat"><span>DRIFT SCORE</span><b>{driftSkor.toLocaleString()}</b></div>
          <div className="sandik-istat"><span>TARGET</span><b>{driftHedef.toLocaleString()}</b></div>
        </div>
        <div className="sandik-butonlar">
          {driftDurum === 'seviyeTamam' ? (
            <button className="baslik-basla" onClick={sonrakiSeviye}>Next Level</button>
          ) : (
            <button className="baslik-basla" onClick={tekrarDene}>Retry Level</button>
          )}
          <button className="pause-dugme" onClick={anaMenu}>Main Menu</button>
        </div>
      </div>
    </div>
  );
}

export function Arayuz() {
  const faz = useArayuz((s) => s.faz);
  const foto = useArayuz((s) => s.foto);
  const yardim = useArayuz((s) => s.yardim);
  const buyukHarita = useArayuz((s) => s.buyukHarita);
  const arabada = useArayuz((s) => s.arabada);
  const arabaYakin = useArayuz((s) => s.arabaYakin);
  const yakinAfis = useArayuz((s) => s.yakinAfis);
  const oyunModu = useArayuz((s) => s.oyunModu);
  const fpsGoster = typeof location !== 'undefined' && location.search.includes('fps');
  return (
    <div className="arayuz">
      <Tuslar />
      {faz === 'baslik' && <Baslik />}
      {faz === 'oyun' && !foto && (
        <>
          <Radar />
          {arabada && <Hiz />}
          <GorevKutusu />
          <Konusma />
          {(arabaYakin || arabada) && oyunModu !== 'park' && oyunModu !== 'drift' && (
            <div className={`istem ${arabada ? 'istem-araba' : ''}`}>
              <kbd>F</kbd>{arabada ? 'Exit Vehicle' : 'Enter BMW 320i G20'}
            </div>
          )}
          {oyunModu === 'park' && (
            <div className="park-ipucu">W/S: Gas/Brake-Reverse | A/D: Steer | Space: Handbrake</div>
          )}
          {oyunModu === 'drift' && (
            <div className="park-ipucu">WASD: Drive | SPACE: Handbrake Drift | SHIFT: Sport Power</div>
          )}
          {yardim && <Yardim />}
          {!yardim && oyunModu !== 'park' && oyunModu !== 'drift' && <div className="yardim-ipucu"><kbd>H</kbd> controls</div>}
          {!buyukHarita && <AfisKarti />}
          {!buyukHarita && !yakinAfis && <YerKarti />}
          {!buyukHarita && oyunModu === 'hazine' && <IpucuPenceresi />}
          {oyunModu === 'hazine' && <HazineSandigiPenceresi />}
          {oyunModu === 'park' && <ParkBitisPenceresi />}
          {oyunModu === 'drift' && <DriftPenceresi />}
          <PauseMenu />
          {buyukHarita && <BuyukHarita />}
          {fpsGoster && <div className="fps-kose"><Fps /> fps</div>}
        </>
      )}
      {faz === 'oyun' && foto && <div className="foto-ipucu"><kbd>P</kbd> exit photo mode · <kbd>Enter</kbd> save</div>}
      {faz !== 'baslik' && !foto && !buyukHarita && <Afis />}
      <div className="atif">© OpenStreetMap contributors · Elevation: Mapzen Terrain Tiles</div>
    </div>
  );
}
