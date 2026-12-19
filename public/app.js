let currentFolderId = null;
let currentView = 'list'; // 'list' or 'grid'
let currentTab = 'files'; // 'files' or 'starred' | 'activity' | 'system'
let currentSort = 'date';
let tumDosyalar = [];
let tumKlasorler = [];
let breadcrumbPath = [{ id: null, name: 'Ana Dizin' }];
let aktifContextDosya = null;

const navTumDosyalar = document.getElementById('navTumDosyalar');
const navYildizlilar = document.getElementById('navYildizlilar');
const navAktivite = document.getElementById('navAktivite');
const navSistem = document.getElementById('navSistem');
const breadcrumbContainer = document.getElementById('breadcrumbContainer');
const aramaKutusu = document.getElementById('aramaKutusu');
const yeniKlasorAcBtn = document.getElementById('yeniKlasorAcBtn');
const dosyaYukleBtn = document.getElementById('dosyaYukleBtn');
const gizliDosyaInput = document.getElementById('gizliDosyaInput');
const listeGorunumBtn = document.getElementById('listeGorunumBtn');
const izgaraGorunumBtn = document.getElementById('izgaraGorunumBtn');
const listeGörünümKapsayici = document.getElementById('listeGörünümKapsayici');
const izgaraGörünümKapsayici = document.getElementById('izgaraGörünümKapsayici');
const liste = document.getElementById('liste');
const klasorlerGrid = document.getElementById('klasorlerGrid');
const klasorlerBolum = document.getElementById('klasorlerBolum');
const anaIcerikBolum = document.getElementById('anaIcerikBolum');
const aktiviteBolum = document.getElementById('aktiviteBolum');
const sistemBolum = document.getElementById('sistemBolum');
const aktiviteListe = document.getElementById('aktiviteListe');
const gecmisTemizleBtn = document.getElementById('gecmisTemizleBtn');
const sistemKartlarGrid = document.getElementById('sistemKartlarGrid');
const bos = document.getElementById('bos');
const siralamaSecim = document.getElementById('siralamaSecim');
const toast = document.getElementById('toast');
const dropZone = document.getElementById('dropZone');
const depolamaMetin = document.getElementById('depolamaMetin');
const depolamaCubuk = document.getElementById('depolamaCubuk');

// Modals
const previewModal = document.getElementById('previewModal');
const previewTitle = document.getElementById('previewTitle');
const previewContent = document.getElementById('previewContent');
const previewKapatBtn = document.getElementById('previewKapatBtn');

const yeniKlasorModal = document.getElementById('yeniKlasorModal');
const yeniKlasorAdiInput = document.getElementById('yeniKlasorAdiInput');
const yeniKlasorIptalBtn = document.getElementById('yeniKlasorIptalBtn');
const yeniKlasorOlusturBtn = document.getElementById('yeniKlasorOlusturBtn');

const shareModal = document.getElementById('shareModal');
const shareFileId = document.getElementById('shareFileId');
const shareLinkInput = document.getElementById('shareLinkInput');
const shareKopyaBtn = document.getElementById('shareKopyaBtn');
const shareExpiresInput = document.getElementById('shareExpiresInput');
const shareMaxDlInput = document.getElementById('shareMaxDlInput');
const sharePasswordInput = document.getElementById('sharePasswordInput');
const shareRevokedCheckbox = document.getElementById('shareRevokedCheckbox');
const shareRegenerateCheckbox = document.getElementById('shareRegenerateCheckbox');
const shareIptalBtn = document.getElementById('shareIptalBtn');
const shareKaydetBtn = document.getElementById('shareKaydetBtn');

const contextMenu = document.getElementById('contextMenu');

function toastGoster(mesaj, tur = 'bilgi') {
  if (!toast) return;
  toast.textContent = mesaj;
  toast.className = 'fixed bottom-6 right-6 z-50 transition-all duration-300 transform translate-y-0 opacity-100 px-4 py-3 rounded-xl shadow-lg text-sm font-medium ';
  if (tur === 'hata') toast.classList.add('bg-red-50', 'text-red-700', 'border', 'border-red-200');
  else if (tur === 'ok') toast.classList.add('bg-emerald-50', 'text-emerald-700', 'border', 'border-emerald-200');
  else toast.classList.add('bg-indigo-50', 'text-indigo-700', 'border', 'border-indigo-200');

  setTimeout(() => {
    toast.classList.add('translate-y-[200%]', 'opacity-0');
  }, 3000);
}

function boyutYaz(bayt) {
  if (bayt < 1024) return bayt + ' B';
  if (bayt < 1024 * 1024) return (bayt / 1024).toFixed(1) + ' KB';
  if (bayt < 1024 * 1024 * 1024) return (bayt / (1024 * 1024)).toFixed(1) + ' MB';
  return (bayt / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
}

function depolamaGuncelle(dosyalar) {
  const toplamBayt = dosyalar.reduce((acc, curr) => acc + curr.file_size, 0);
  const maxBayt = 1024 * 1024 * 1024; // 1 GB limit
  const yuzde = Math.min(100, (toplamBayt / maxBayt) * 100);
  if (depolamaMetin) depolamaMetin.textContent = boyutYaz(toplamBayt) + ' / 1 GB';
  if (depolamaCubuk) depolamaCubuk.style.width = yuzde + '%';
}

function dosyaIkonuGetir(mime) {
  if (!mime) return `<svg class="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>`;
  if (mime.startsWith('image/')) return `<svg class="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>`;
  if (mime.includes('pdf')) return `<svg class="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>`;
  if (mime.startsWith('video/')) return `<svg class="w-6 h-6 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>`;
  return `<svg class="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>`;
}

async function aktiviteYukle() {
  if (anaIcerikBolum) anaIcerikBolum.classList.add('hidden');
  if (sistemBolum) sistemBolum.classList.add('hidden');
  if (aktiviteBolum) aktiviteBolum.classList.remove('hidden');

  try {
    const res = await fetch('/api/activity');
    if (!res.ok) throw new Error('Aktiviteler alınamadı');
    const logs = await res.json();
    if (aktiviteListe) {
      aktiviteListe.replaceChildren(...logs.map(logSatirYap));
    }
  } catch (err) {
    toastGoster(err.message, 'hata');
  }
}

function logSatirYap(log) {
  const tr = document.createElement('tr');
  tr.className = 'hover:bg-slate-50/80 transition-colors';

  const islemTd = document.createElement('td');
  islemTd.className = 'py-3.5 px-6 font-medium text-slate-900';
  islemTd.textContent = log.action;

  const turTd = document.createElement('td');
  turTd.className = 'py-3.5 px-6 text-slate-600';
  turTd.textContent = log.target_type;

  const adTd = document.createElement('td');
  adTd.className = 'py-3.5 px-6 text-slate-600 truncate max-w-[200px]';
  adTd.textContent = log.target_name;

  const detayTd = document.createElement('td');
  detayTd.className = 'py-3.5 px-6 text-slate-500 text-xs';
  detayTd.textContent = log.details || '-';

  const tarihTd = document.createElement('td');
  tarihTd.className = 'py-3.5 px-6 text-slate-500 whitespace-nowrap';
  tarihTd.textContent = new Date(log.created_at).toLocaleString('tr-TR');

  tr.append(islemTd, turTd, adTd, detayTd, tarihTd);
  return tr;
}

if (gecmisTemizleBtn) {
  gecmisTemizleBtn.addEventListener('click', async () => {
    if (!confirm('Aktivite geçmişini silmek istediğinize emin misiniz?')) return;
    try {
      const res = await fetch('/api/activity', { method: 'DELETE' });
      if (!res.ok) throw new Error('Geçmiş temizlenemedi');
      toastGoster('Aktivite geçmişi temizlendi', 'ok');
      aktiviteYukle();
    } catch (err) {
      toastGoster(err.message, 'hata');
    }
  });
}

async function sistemBilgisiYukle() {
  if (anaIcerikBolum) anaIcerikBolum.classList.add('hidden');
  if (aktiviteBolum) aktiviteBolum.classList.add('hidden');
  if (sistemBolum) sistemBolum.classList.remove('hidden');

  try {
    const res = await fetch('/api/system/info');
    if (!res.ok) throw new Error('Sistem bilgisi alınamadı');
    const info = await res.json();

    if (sistemKartlarGrid) {
      sistemKartlarGrid.innerHTML = `
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Çalışma Süresi (Uptime)</p>
          <p class="text-xl font-bold text-slate-900">${Math.floor(info.uptime / 60)} dakika</p>
        </div>
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Node.js Sürümü</p>
          <p class="text-xl font-bold text-slate-900">${info.nodeVersion}</p>
        </div>
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Veritabanı Boyutu</p>
          <p class="text-xl font-bold text-slate-900">${boyutYaz(info.dbSize)}</p>
        </div>
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Yüklenen Dosya Boyutu</p>
          <p class="text-xl font-bold text-slate-900">${boyutYaz(info.uploadsSize)}</p>
        </div>
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Toplam Dosya / Klasör</p>
          <p class="text-xl font-bold text-slate-900">${info.filesCount