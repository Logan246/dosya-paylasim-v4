# Proje Planı ve Adımları

## Adım 1: Temel Proje Yapısı ve Sunucu
- [x] Node.js projesi ve paketlerin kurulumu (`package.json`)
- [x] Express sunucusunun hazırlanması (`server.js`)
- [x] `.env` desteği ile `HOST` ve `PORT` yapılandırması
- [x] `helmet` ve statik `public` klasörünün eklenmesi

## Adım 2: SQLite Veritabanı Altyapısı
- [x] `better-sqlite3` ile `data/database.sqlite` bağlantısının kurulması (`db.js`)
- [x] `files` tablosunun oluşturulması (id, original_name, stored_name, share_token, file_size, created_at)

## Adım 3: Dosya Yükleme Endpoint'i
- [x] `multer` ile `uploads` klasörüne dosya kaydı
- [x] 100 MB dosya boyutu sınırı ve hata yönetimi
- [x] Türkçe karakter düzeltmesi ve veritabanına kayıt (`POST /api/upload`)

## Adım 4: Dosya Yönetim Endpoint'leri
- [x] `GET /api/files` ile dosya listeleme
- [x] `GET /download/:token` ile güvenli dosya indirme
- [x] `DELETE /api/files/:id` ile dosya silme

## Adım 5: Ön Yüz (Frontend)
- [x] `public/index.html` ve `public/app.js` dosyalarının oluşturulması
- [x] Dosya yükleme formu ve dinamik tablo yapısı
- [x] Paylaşım linkini panoya kopyalama özelliği

## Adım 6: Yetkilendirme ve Güvenlik Altyapısı
- [x] `files` tablosuna `user_id` sütununun eklenmesi
- [x] `AUTH_ENABLED` ve `requireAuth` middleware yapısının kurulması
- [x] Güvenli host kontrollerinin eklenmesi

## Adım 7: Modern Arayüz (UI/UX) Yenilemesi
- [x] Tailwind CSS entegrasyonu ve modern kart/tablo tasarımı
- [x] Sürükle-bırak destekli dosya yükleme alanı
- [x] Toast bildirim sistemi ve arama/filtreleme özellikleri
