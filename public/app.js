const form = document.getElementById('yukleForm');
const dosyaSec = document.getElementById('dosyaSec');
const dropZone = document.getElementById('dropZone');
const secilenDosyaBilgi = document.getElementById('secilenDosyaBilgi');
const dosyaAdiText = document.getElementById('dosyaAdiText');
const dosyaBoyutText = document.getElementById('dosyaBoyutText');
const iptalSecimDugme = document.getElementById('iptalSecimDugme');
const yukleDugme = document.getElementById('yukleDugme');
const aramaKutusu = document.getElementById('aramaKutusu');
const toast = document.getElementById('toast');
const liste = document.getElementById('liste');
const bos = document.getElementById('bos');
const toplamDosyaSayisi = document.getElementById('toplamDosyaSayisi');
const toplamDosyaBoyutu = document.getElementById('toplamDosyaBoyutu');

let tumDosyalar = [];

function toastGoster(mesaj, tur = 'bilgi') {
  if (!toast) return;
  toast.textContent = mesaj;
  toast.className = 'fixed top-4 right-4 z-50 transition-all duration-300 transform translate-y-0 opacity-100 px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-medium ';
  
  if (tur === 'hata') {
    toast.classList.add('bg-red-50', 'text-red-700', 'border', 'border-red-200');
  } else if (tur === 'ok') {
    toast.classList.add('bg-emerald-50', 'text-emerald-700', 'border', 'border-emerald-200');
  } else {
    toast.classList.add('bg-indigo-50', 'text-indigo-700', 'border', 'border-indigo-200');
  }

  setTimeout(() => {
    toast.classList.add('translate-y-[-200%]', 'opacity-0');
  }, 3000);
}

function boyutYaz(bayt) {
  if (bayt < 1024) return bayt + ' B';
  if (bayt < 1024 * 1024) return (bayt / 1024).toFixed(1) + ' KB';
  if (bayt < 1024 * 1024 * 1024) return (bayt / (1024 * 1024)).toFixed(1) + ' MB';
  return (bayt / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
}

if (dropZone && dosyaSec) {
  dropZone.addEventListener('click', () => dosyaSec.click());

  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('border-indigo-500', 'bg-indigo-50/50');
  });

  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('border-indigo-500', 'bg-indigo-50/50');
  });

  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('border-indigo-500', 'bg-indigo-50/50');
    if (e.dataTransfer.files.length) {
      dosyaSec.files = e.dataTransfer.files;
      dosyaSecSecildi();
    }
  });

  dosyaSec.addEventListener('change', () => {
    dosyaSecSecildi();
  });
}

function dosyaSecSecildi() {
  if (dosyaSec.files.length > 0) {
    const secilen = dosyaSec.files[0];
    if (secilen.size > 100 * 1024 * 1024) {
      toastGoster('Dosya boyutu 100 MB sınırını aşamaz!', 'hata');
      sifirlaForm();
      return;
    }
    if (dosyaAdiText) dosyaAdiText.textContent = secilen.name;
    if (dosyaBoyutText) dosyaBoyutText.textContent = boyutYaz(secilen.size);
    if (secilenDosyaBilgi) secilenDosyaBilgi.classList.remove('hidden');
    if (dropZone) dropZone.classList.add('hidden');
  }
}

if (iptalSecimDugme) {
  iptalSecimDugme.addEventListener('click', () => {
    sifirlaForm();
  });
}

function sifirlaForm() {
  if (form) form.reset();
  if (secilenDosyaBilgi) secilenDosyaBilgi.classList.add('hidden');
  if (dropZone) dropZone.classList.remove('hidden');
}

function yedekKopyala(input, bitti) {
  input.select();
  try { if (document.execCommand('copy')) bitti(); } catch (e) { /* elle kopyalanır */ }
}

function kopyala(input, dugme) {
  const orijinalMetin = dugme.textContent;
  const bitti = () => {
    dugme.textContent = 'Kopyalandı!';
    dugme.className = 'bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0';
    toastGoster('Bağlantı panoya kopyalandı.', 'ok');
    setTimeout(() => { 
      dugme.textContent = orijinalMetin; 
      dugme.className = 'bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0';
    }, 1500);
  };
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(input.value).then(bitti).catch(() => yedekKopyala(input, bitti));
  } else {
    yedekKopyala(input, bitti);
  }
}

function ozetleriGuncelle(dosyalar) {
  if (toplamDosyaSayisi) toplamDosyaSayisi.textContent = dosyalar.length;
  const toplamBoyut = dosyalar.reduce((acc, curr) => acc + curr.file_size, 0);
  if (toplamDosyaBoyutu) toplamDosyaBoyutu.textContent = boyutYaz(toplamBoyut);
}

function satirYap(dosya) {
  const tr = document.createElement('tr');
  tr.className = 'hover:bg-slate-50/80 transition-colors';

  const ad = document.createElement('td');
  ad.className = 'py-3.5 px-6 font-medium text-slate-900 truncate max-w-[200px]';
  ad.textContent = dosya.original_name;
  ad.title = dosya.original_name;

  const boyut = document.createElement('td');
  boyut.className = 'py-3.5 px-6 text-slate-600 whitespace-nowrap';
  boyut.textContent = boyutYaz(dosya.file_size);

  const tarih = document.createElement('td');
  tarih.className = 'py-3.5 px-6 text-slate-600 whitespace-nowrap';
  tarih.textContent = new Date(dosya.created_at).toLocaleString('tr-TR');

  const linkHucre = document.createElement('td');
  linkHucre.className = 'py-3.5 px-6';
  const linkGroup = document.createElement('div');
  linkGroup.className = 'flex items-center gap-2';

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-600 w-44 focus:outline-none';
  input.readOnly = true;
  input.value = location.origin + '/download/' + dosya.share_token;

  const kopyaDugme = document.createElement('button');
  kopyaDugme.type = 'button';
  kopyaDugme.textContent = 'Kopyala';
  kopyaDugme.className = 'bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0';
  kopyaDugme.addEventListener('click', () => kopyala(input, kopyaDugme));

  linkGroup.append(input, kopyaDugme);
  linkHucre.append(linkGroup);

  const islem = document.createElement('td');
  islem.className = 'py-3.5 px-6 text-right whitespace-nowrap';
  const islemGroup = document.createElement('div');
  islemGroup.className = 'flex items-center justify-end gap-2';

  const indirA = document.createElement('a');
  indirA.href = '/download/' + dosya.share_token;
  indirA.textContent = 'İndir';
  indirA.className = 'bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors inline-block';

  const silDugme = document.createElement('button');
  silDugme.type = 'button';
  silDugme.textContent = 'Sil';
  silDugme.className = 'bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors';
  silDugme.addEventListener('click', () => sil(dosya));

  islemGroup.append(indirA, silDugme);
  islem.append(islemGroup);

  tr.append(ad, boyut, tarih, linkHucre, islem);
  return tr;
}

function listeCiz(dosyalar) {
  if (liste) liste.replaceChildren(...dosyalar.map(satirYap));
  if (bos) bos.hidden = dosyalar.length > 0;
  ozetleriGuncelle(dosyalar);
}

async function listele() {
  try {
    const cevap = await fetch('/api/files');
    if (!cevap.ok) throw new Error('Dosya listesi alınamadı');
    tumDosyalar = await cevap.json();
    
    // Arama filtresi varsa uygula
    const aramaMetni = aramaKutusu ? aramaKutusu.value.toLowerCase().trim() : '';
    const filtrelenmis = aramaMetni 
      ? tumDosyalar.filter(d => d.original_name.toLowerCase().includes(aramaMetni))
      : tumDosyalar;

    listeCiz(filtrelenmis);
  } catch (hata) {
    toastGoster(hata.message, 'hata');
  }
}

if (aramaKutusu) {
  aramaKutusu.addEventListener('input', () => {
    const aramaMetni = aramaKutusu.value.toLowerCase().trim();
    const filtrelenmis = aramaMetni 
      ? tumDosyalar.filter(d => d.original_name.toLowerCase().includes(aramaMetni))
      : tumDosyalar;
    listeCiz(filtrelenmis);
  });
}

async function sil(dosya) {
  if (!confirm('"' + dosya.original_name + '" adlı dosyayı silmek istediğinize emin misiniz?')) return;
  try {
    const cevap = await fetch('/api/files/' + dosya.id, { method: 'DELETE' });
    if (!cevap.ok) throw new Error('Dosya silinemedi');
    toastGoster('Dosya başarıyla silindi.', 'ok');
    listele();
  } catch (hata) {
    toastGoster(hata.message, 'hata');
  }
}

if (form) {
  form.addEventListener('submit', async (olay) => {
    olay.preventDefault();
    if (!dosyaSec.files.length) return;
    
    const veri = new FormData();
    veri.append('file', dosyaSec.files[0]);
    
    if (yukleDugme) {
      yukleDugme.disabled = true;
      yukleDugme.textContent = 'Yükleniyor...';
    }
    
    toastGoster('Dosya yükleniyor...', 'bilgi');
    
    try {
      const cevap = await fetch('/api/upload', { method: 'POST', body: veri });
      if (!cevap.ok) {
        let metin = 'Yükleme başarısız';
        try { const j = await cevap.json(); if (j.error) metin = j.error; } catch (e) { /* JSON yok */ }
        throw new Error(metin);
      }
      sifirlaForm();
      toastGoster('Dosya başarıyla yüklendi.', 'ok');
      listele();
    } catch (hata) {
      toastGoster(hata.message, 'hata');
    } finally {
      if (yukleDugme) {
        yukleDugme.disabled = false;
        yukleDugme.textContent = 'Yüklemeyi Başlat';
      }
    }
  });
}

listele();
