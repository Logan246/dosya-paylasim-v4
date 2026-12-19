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