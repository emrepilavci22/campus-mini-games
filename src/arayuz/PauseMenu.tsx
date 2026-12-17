// ESC Pause Menu (English UI, dark navy & gold theme)
import { grafikKaydet, oyun, useArayuz } from '../durum';
import { basaDon } from '../oyun/Denetim';
import { girdiTemizle } from '../oyun/girdi';
import { sesAcKapat } from '../oyun/ses';

export function PauseMenu() {
  const duraklatildi = useArayuz((s) => s.duraklatildi);
  const oyunModu = useArayuz((s) => s.oyunModu);
  const sesAcik = useArayuz((s) => s.sesAcik);
  const grafik = useArayuz((s) => s.grafik);
  const ayarla = useArayuz((s) => s.ayarla);

  if (!duraklatildi) return null;

  const devamEt = () => {
    girdiTemizle();
    ayarla({ duraklatildi: false });
  };

  const modSec = (yeniMod: 'taksi' | 'hazine' | 'park' | 'drift') => {
    girdiTemizle();
    basaDon();
    if (yeniMod === 'taksi') {
      oyun.arabada = true;
      oyun.oyuncu.gorunur = false;
      ayarla({
        oyunModu: 'taksi',
        arabada: true,
        duraklatildi: false,
        konusma: null,
        afis: null,
        sandikDurum: 'kapali',
      });
    } else if (yeniMod === 'park') {
      oyun.arabada = true;
      oyun.oyuncu.gorunur = false;
      oyun.zaman = 0;
      ayarla({
        oyunModu: 'park',
        arabada: true,
        duraklatildi: false,
        parkAsama: 1,
        parkHasar: 0,
        parkYildiz: 0,
        parkIlerleme: 0,
        parkDurum: 'suruyor',
        parkSure: 0,
        parkMesaj: null,
        konusma: null,
        afis: null,
        sandikDurum: 'kapali',
      });
    } else if (yeniMod === 'drift') {
      oyun.arabada = true;
      oyun.oyuncu.gorunur = false;
      ayarla({
        oyunModu: 'drift',
        arabada: true,
        duraklatildi: false,
        driftSeviye: 1,
        driftSkor: 0,
        driftHedef: 1000,
        driftCombo: 1,
        driftAci: 0,
        driftAnlik: 0,
        driftKalan: 45,
        driftAktif: false,
        driftZoneIcinde: false,
        driftDeneme: useArayuz.getState().driftDeneme + 1,
        driftDurum: 'onbilgi',
        konusma: null,
        afis: null,
        sandikDurum: 'kapali',
      });
    } else {
      oyun.arabada = false;
      oyun.oyuncu.gorunur = true;
      ayarla({
        oyunModu: 'hazine',
        arabada: false,
        duraklatildi: false,
        gorevNo: 1,
        gorevDurum: 'bekliyor',
        gorevAsama: 0,
        kalan: 0,
        konusma: null,
        afis: null,
        sandikDurum: 'kapali',
      });
    }
  };

  const sifirla = () => {
    girdiTemizle();
    basaDon();
    if (oyunModu === 'taksi' || oyunModu === 'park' || oyunModu === 'drift') {
      oyun.arabada = true;
      oyun.oyuncu.gorunur = false;
      ayarla({ arabada: true, duraklatildi: false });
    } else {
      ayarla({ duraklatildi: false });
    }
  };

  const anaMenu = () => {
    girdiTemizle();
    basaDon();
    ayarla({
      faz: 'baslik',
      duraklatildi: false,
      yardim: false,
      buyukHarita: false,
      foto: false,
      afisBuyuk: false,
      ipucuPencere: false,
      sandikDurum: 'kapali',
      konusma: null,
      afis: null,
    });
  };

  const sesDegistir = () => {
    const acik = sesAcKapat();
    ayarla({ sesAcik: acik });
  };

  const grafikDegistir = () => {
    const yeni = grafik === 'dusuk' ? 'yuksek' : 'dusuk';
    ayarla({ grafik: yeni });
    grafikKaydet(yeni);
  };

  return (
    <div className="pause-ekran" onClick={devamEt}>
      <div className="pause-kart" onClick={(e) => e.stopPropagation()}>
        <h2>PAUSED</h2>
        <div className="pause-alt">Campus Mini Games</div>

        <div className="pause-butonlar">
          <button type="button" className="baslik-basla" onClick={devamEt}>Resume Game</button>
          {oyunModu !== 'taksi' && <button type="button" className="pause-dugme" onClick={() => modSec('taksi')}>Switch to Taxi Mode</button>}
          {oyunModu !== 'hazine' && <button type="button" className="pause-dugme" onClick={() => modSec('hazine')}>Switch to Treasure Hunt</button>}
          {oyunModu !== 'park' && <button type="button" className="pause-dugme" onClick={() => modSec('park')}>Switch to Parking Master</button>}
          {oyunModu !== 'drift' && <button type="button" className="pause-dugme" onClick={() => modSec('drift')}>Switch to Drift Challenge</button>}
          <button type="button" className="pause-dugme" onClick={sifirla}>Unstuck / Reset Position</button>
          <button type="button" className="pause-dugme pause-cikis" onClick={anaMenu}>Main Menu</button>
        </div>

        <div className="pause-ayarlar">
          <button type="button" className="pause-ayar" onClick={sesDegistir}>
            <span>Sound</span>
            <b>{sesAcik ? 'On' : 'Off'}</b>
          </button>
          <button type="button" className="pause-ayar" onClick={grafikDegistir}>
            <span>Graphics</span>
            <b>{grafik === 'dusuk' ? 'Low' : 'High'}</b>
          </button>
        </div>

        <div className="pause-kontroller">
          WASD: Move / Drive | Shift: Sprint / Sport | Space: Brake | F: Enter/Exit Taxi | E: Clues &amp; Posters | ESC: Pause
        </div>
      </div>
    </div>
  );
}
