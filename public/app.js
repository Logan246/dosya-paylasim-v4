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
          <p class="text-xl font-bold text-slate-900">${info.filesCount} Dosya / ${info.foldersCount} Klasör</p>
        </div>
      `;
    }
  } catch (err) {
    toastGoster(err.message, 'hata');
  }
}

async function veriCek() {
  if (currentTab === 'activity') {
    aktiviteYukle();
    return;
  }
  if (currentTab === 'system') {
    sistemBilgisiYukle();
    return;
  }

  if (anaIcerikBolum) anaIcerikBolum.classList.remove('hidden');
  if (aktiviteBolum) aktiviteBolum.classList.add('hidden');
  if (sistemBolum) sistemBolum.classList.add('hidden');

  try {
    const search = aramaKutusu ? aramaKutusu.value.trim() : '';
    let urlFiles = `/api/files?sort=${currentSort}`;
    let urlFolders = `/api/folders?parentId=${currentFolderId !== null ? currentFolderId : ''}`;

    if (currentTab === 'starred') {
      urlFiles = `/api/files?starred=1&sort=${currentSort}`;
      if (klasorlerBolum) klasorlerBolum.style.display = 'none';
    } else if (search) {
      urlFiles = `/api/files?search=${encodeURIComponent(search)}&sort=${currentSort}`;
      if (klasorlerBolum) klasorlerBolum.style.display = 'none';
    } else {
      if (klasorlerBolum) klasorlerBolum.style.display = 'block';
      urlFiles = `/api/files?folderId=${currentFolderId !== null ? currentFolderId : 'null'}&sort=${currentSort}`;
    }

    const [filesRes, foldersRes] = await Promise.all([
      fetch(urlFiles),
      currentTab === 'files' && !search ? fetch(urlFolders) : Promise.resolve({ ok: true, json: () => [] })
    ]);

    if (!filesRes.ok) throw new Error('Dosyalar alınamadı');
    tumDosyalar = await filesRes.json();
    if (currentTab === 'files' && !search && foldersRes.ok) {
      tumKlasorler = await foldersRes.json();
    } else {
      tumKlasorler = [];
    }

    depolamaGuncelle(tumDosyalar);
    ekraniCiz();
  } catch (err) {
    toastGoster(err.message, 'hata');
  }
}

function breadcrumbCiz() {
  if (!breadcrumbContainer) return;
  breadcrumbContainer.innerHTML = '';
  breadcrumbPath.forEach((item, index) => {
    if (index > 0) {
      const sep = document.createElement('span');
      sep.textContent = '/';
      sep.className = 'text-slate-400';
      breadcrumbContainer.appendChild(sep);
    }
    const btn = document.createElement('button');
    btn.textContent = item.name;
    btn.className = index === breadcrumbPath.length - 1 ? 'font-semibold text-slate-900' : 'hover:text-indigo-600 transition-colors';
    btn.addEventListener('click', () => {
      breadcrumbPath = breadcrumbPath.slice(0, index + 1);
      currentFolderId = item.id;
      currentTab = 'files';
      if (aramaKutusu) aramaKutusu.value = '';
      veriCek();
    });
    breadcrumbContainer.appendChild(btn);
  });
}

function ekraniCiz() {
  breadcrumbCiz();

  if (klasorlerGrid) {
    klasorlerGrid.innerHTML = '';
    tumKlasorler.forEach(klasor => {
      const card = document.createElement('div');
      card.className = 'bg-white p-4 rounded-2xl border border-slate-200 hover:border-indigo-500 transition-all flex items-center justify-between group cursor-pointer shadow-sm';
      
      const sol = document.createElement('div');
      sol.className = 'flex items-center gap-3 truncate';
      sol.innerHTML = `<div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/></svg>
      </div>`;
      const adSpan = document.createElement('span');
      adSpan.className = 'font-medium text-slate-700 truncate text-sm';
      adSpan.textContent = klasor.name;
      sol.appendChild(adSpan);
      card.appendChild(sol);

      sol.addEventListener('click', () => {
        currentFolderId = klasor.id;
        breadcrumbPath.push({ id: klasor.id, name: klasor.name });
        veriCek();
      });

      const menu = document.createElement('div');
      menu.className = 'opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1';
      
      const silBtn = document.createElement('button');
      silBtn.className = 'p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-slate-100';
      silBtn.innerHTML = `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>`;
      silBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (!confirm(`"${klasor.name}" klasörünü ve içindekileri silmek istediğinize emin misiniz?`)) return;
        await fetch('/api/folders/' + klasor.id, { method: 'DELETE' });
        toastGoster('Klasör silindi', 'ok');
        veriCek();
      });
      menu.appendChild(silBtn);
      card.appendChild(menu);

      klasorlerGrid.appendChild(card);
    });
    if (klasorlerBolum) {
      klasorlerBolum.style.display = (tumKlasorler.length > 0 || currentFolderId !== null) && currentTab === 'files' && !aramaKutusu.value ? 'block' : 'none';
    }
  }

  if (currentView === 'list') {
    if (listeGörünümKapsayici) listeGörünümKapsayici.classList.remove('hidden');
    if (izgaraGörünümKapsayici) izgaraGörünümKapsayici.classList.add('hidden');
    if (liste) liste.replaceChildren(...tumDosyalar.map(dosyaSatirYap));
  } else {
    if (listeGörünümKapsayici) listeGörünümKapsayici.classList.add('hidden');
    if (izgaraGörünümKapsayici) izgaraGörünümKapsayici.classList.remove('hidden');
    if (izgaraGörünümKapsayici) izgaraGörünümKapsayici.replaceChildren(...tumDosyalar.map(dosyaIzgaraYap));
  }

  if (bos) {
    bos.hidden = tumDosyalar.length > 0 || tumKlasorler.length > 0;
  }
}

function dosyaSatirYap(dosya) {
  const tr = document.createElement('tr');
  tr.className = 'hover:bg-slate-50/80 transition-colors';
  tr.addEventListener('contextmenu', (e) => contextMenuGoster(e, dosya));

  const adTd = document.createElement('td');
  adTd.className = 'py-3.5 px-6 font-medium text-slate-900 flex items-center gap-3';
  adTd.innerHTML = dosyaIkonuGetir(dosya.mime_type);
  const adSpan = document.createElement('span');
  adSpan.className = 'truncate max-w-[220px] cursor-pointer hover:text-indigo-600';
  adSpan.textContent = dosya.original_name;
  adSpan.addEventListener('click', () => onizle(dosya));
  adTd.appendChild(adSpan);

  const boyutTd = document.createElement('td');
  boyutTd.className = 'py-3.5 px-6 text-slate-600 whitespace-nowrap';
  boyutTd.textContent = boyutYaz(dosya.file_size);

  const tarihTd = document.createElement('td');
  tarihTd.className = 'py-3.5 px-6 text-slate-600 whitespace-nowrap';
  tarihTd.textContent = new Date(dosya.created_at).toLocaleString('tr-TR');

  const indirmeTd = document.createElement('td');
  indirmeTd.className = 'py-3.5 px-6 text-slate-600 whitespace-nowrap';
  indirmeTd.textContent = dosya.download_count + ' indirme';

  const islemTd = document.createElement('td');
  islemTd.className = 'py-3.5 px-6 text-right whitespace-nowrap';
  islemTd.appendChild(islemGrubuOlustur(dosya));

  tr.append(adTd, boyutTd, tarihTd, indirmeTd, islemTd);
  return tr;
}

function dosyaIzgaraYap(dosya) {
  const card = document.createElement('div');
  card.className = 'bg-white p-4 rounded-2xl border border-slate-200 hover:border-indigo-500 transition-all flex flex-col justify-between shadow-sm group';
  card.addEventListener('contextmenu', (e) => contextMenuGoster(e, dosya));

  const top = document.createElement('div');
  top.className = 'flex items-start justify-between mb-3';
  top.innerHTML = `<div class="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center">${dosyaIkonuGetir(dosya.mime_type)}</div>`;
  
  const yildizBtn = document.createElement('button');
  yildizBtn.className = `p-1.5 rounded-lg transition-colors ${dosya.is_starred ? 'text-amber-500 bg-amber-50' : 'text-slate-300 hover:text-amber-500'}`;
  yildizBtn.innerHTML = `<svg class="w-5 h-5" fill="${dosya.is_starred ? 'currentColor' : 'none'}" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"/></svg>`;
  yildizBtn.addEventListener('click', async () => {
    await fetch('/api/files/' + dosya.id, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_starred: dosya.is_starred ? 0 : 1 })
    });
    veriCek();
  });
  top.appendChild(yildizBtn);
  card.appendChild(top);

  const info = document.createElement('div');
  info.className = 'mb-4 cursor-pointer';
  info.innerHTML = `<p class="font-medium text-slate-900 truncate text-sm mb-1">${dosya.original_name}</p>
  <p class="text-xs text-slate-400">${boyutYaz(dosya.file_size)}</p>`;
  info.addEventListener('click', () => onizle(dosya));
  card.appendChild(info);

  card.appendChild(islemGrubuOlustur(dosya));
  return card;
}

function islemGrubuOlustur(dosya) {
  const div = document.createElement('div');
  div.className = 'flex items-center justify-end gap-1';

  const paylasBtn = document.createElement('button');
  paylasBtn.className = 'p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-100 transition-colors';
  paylasBtn.title = 'Paylaşım Ayarları';
  paylasBtn.innerHTML = `<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0