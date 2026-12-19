const form = document.getElementById('yukleForm');
const dosyaSec = document.getElementById('dosyaSec');
const mesaj = document.getElementById('mesaj');
const liste = document.getElementById('liste');
const bos = document.getElementById('bos');

function mesajGoster(metin, tur) {
  mesaj.textContent = metin;
  mesaj.className = tur || 'bilgi';
}

function boyutYaz(bayt) {
  if (bayt < 1024) return bayt + ' B';
  if (bayt < 1024 * 1024) return (bayt / 1024).toFixed(1) + ' KB';
  return (bayt / (1024 * 1024)).toFixed(1) + ' MB';
}

function yedekKopyala(input, bitti) {
  input.select();
  try { if (document.execCommand('copy')) bitti(); } catch (e) { /* elle kopyalanır */ }
}

function kopyala(input, dugme) {
  const bitti = () => {
    dugme.textContent = 'Kopyalandı';
    dugme.style.backgroundColor = 'var(--success)';
    setTimeout(() => { 
      dugme.textContent = 'Kopyala'; 
      dugme.style.backgroundColor = '';
    }, 1500);
  };
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(input.value).then(bitti).catch(() => yedekKopyala(input, bitti));
  } else {
    yedekKopyala(input, bitti);
  }
}

function satirYap(dosya) {
  const tr = document.createElement('tr');

  const ad = document.createElement('td');
  ad.textContent = dosya.original_name;
  ad.style.fontWeight = '500';

  const boyut = document.createElement('td');
  boyut.textContent = boyutYaz(dosya.file_size);

  const tarih = document.createElement('td');
  tarih.textContent = new Date(dosya.created_at).toLocaleString('tr-TR');

  const linkHucre = document.createElement('td');
  const linkGroup = document.createElement('div');
  linkGroup.className = 'link-group';

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'link';
  input.readOnly = true;
  input.value = location.origin + '/download/' + dosya.share_token;

  const kopyaDugme = document.createElement('button');
  kopyaDugme.type = 'button';
  kopyaDugme.textContent = 'Kopyala';
  kopyaDugme.addEventListener('click', () => kopyala(input, kopyaDugme));

  linkGroup.append(input, kopyaDugme);
  linkHucre.append(linkGroup);

  const islem = document.createElement('td');
  const silDugme = document.createElement('button');
  silDugme.type = 'button';
  silDugme.className = 'danger';
  silDugme.textContent = 'Sil';
  silDugme.addEventListener('click', () => sil(dosya));
  islem.append(silDugme);

  tr.append(ad, boyut, tarih, linkHucre, islem);
  return tr;
}

async function listele() {
  try {
    const cevap = await fetch('/api/files');
    if (!cevap.ok) throw new Error('Dosya listesi alınamadı');
    const dosyalar = await cevap.json();
    liste.replaceChildren(...dosyalar.map(satirYap));
    bos.hidden = dosyalar.length > 0;
  } catch (hata) {
    mesajGoster(hata.message, 'hata');
  }
}

async function sil(dosya) {
  if (!confirm('"' + dosya.original_name + '" adlı dosyayı silmek istediğinize emin misiniz?')) return;
  try {
    const cevap = await fetch('/api/files/' + dosya.id, { method: 'DELETE' });
    if (!cevap.ok) throw new Error('Dosya silinemedi');
    mesajGoster('Dosya başarıyla silindi.', 'ok');
    listele();
  } catch (hata) {
    mesajGoster(hata.message, 'hata');
  }
}

form.addEventListener('submit', async (olay) => {
  olay.preventDefault();
  if (!dosyaSec.files.length) return;
  const veri = new FormData();
  veri.append('file', dosyaSec.files[0]);
  mesajGoster('Dosya yükleniyor...', 'bilgi');
  try {
    const cevap = await fetch('/api/upload', { method: 'POST', body: veri });
    if (!cevap.ok) {
      let metin = 'Yükleme başarısız';
      try { const j = await cevap.json(); if (j.error) metin = j.error; } catch (e) { /* JSON yok */ }
      throw new Error(metin);
    }
    form.reset();
    mesajGoster('Dosya başarıyla yüklendi.', 'ok');
    listele();
  } catch (hata) {
    mesajGoster(hata.message, 'hata');
  }
});

listele();
