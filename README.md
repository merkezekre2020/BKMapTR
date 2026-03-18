# Burger King Türkiye Şube Haritası

Türkiye'deki Burger King şubelerini Leaflet tabanlı interaktif harita üzerinde gösteren React uygulaması.

## Özellikler

- Türkçe arayüz
- Türkiye odaklı başlangıç haritası
- Şube başına marker
- Marker clustering
- Şehir ve ilçe bazlı arama
- Mobil uyumlu responsive düzen
- Veri yükleme sırasında loading durumu
- Hata durumunda açıklayıcı error ekranı
- Ayrı veri katmanı ve JSON/API entegrasyon noktası

## Kullanılan Paketler

- `react`
- `react-dom`
- `react-leaflet`
- `leaflet`
- `leaflet.markercluster`
- `vite`
- `typescript`

## Kurulum

```bash
npm install
```

## Çalıştırma

Geliştirme sunucusu:

```bash
npm run dev
```

Production build:

```bash
npm run build
```

Build önizleme:

```bash
npm run preview
```

## GitHub Pages Deploy

Ana dala her push'ta otomatik deploy için `.github/workflows/deploy.yml` eklendi.

GitHub deposunda şu ayarı açın:

- `Settings` -> `Pages`
- `Build and deployment`
- `Source`: `GitHub Actions`

Workflow, yayına almadan önce resmi Burger King sitesinden şube verisini yeniden üretir.

## Veri Kaynağı

Uygulama varsayılan olarak önce resmi Burger King verisini taklit eden yerel JSON kaynağını yükler:

```text
/data/burger-king-branches.generated.json
```

`npm run data:refresh` komutu, resmi Burger King restoran sayfalarını tarayıp bu JSON dosyasını üretir.

Gerçek bir API veya güncel JSON dosyası kullanmak için `.env` dosyasında şu değişkeni tanımlayabilirsiniz:

```bash
VITE_BRANCHES_DATA_URL=https://example.com/burger-king-branches.json
```

Fallback olarak örnek veri dosyası da mevcuttur:

```text
/data/burger-king-branches.sample.json
```

JSON şema örneği:

```json
[
  {
    "id": "bk-istanbul-kadikoy",
    "name": "Burger King Kadıköy",
    "city": "İstanbul",
    "district": "Kadıköy",
    "address": "Örnek adres",
    "phone": "+90 212 000 00 00",
    "hours": "10:00 - 23:00",
    "latitude": 40.99,
    "longitude": 29.02
  }
]
```

## Not

Bu depodaki JSON dosyası örnek/demo veri içerir. Güncel ve güvenilir bir şube kaynağı sağlandığında veri dosyasını veya API uç noktasını değiştirmeniz yeterlidir; harita, arama ve clustering katmanı aynı kalır.
