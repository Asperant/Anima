# Local AI Setup (Ollama + Node Backend)

1. Ollama'yı kur.
2. Modeli indir:

```bash
ollama pull qwen2.5:7b-instruct
```

Hızlı test için alternatif:

```bash
ollama pull qwen2.5:3b-instruct
```

3. Server env dosyasını oluştur:

```bash
cp server/.env.example server/.env
```

4. Backend server'ı çalıştır:

```bash
cd server
npm install
npm run dev
```

5. Frontend'i çalıştır:

```bash
npm install
npm run dev
```

6. Health check:

`http://localhost:8787/health`

Notlar:
- Frontend artık Groq API key kullanmaz.
- AI çağrıları local backend'e gider.
- Backend Ollama JSON mode kullanır.
- Sorular `questionBank.json` üzerinden seçilir.
- Local AI soru üretmez; yalnızca sonuç metnini kişiselleştirmek için kullanılır.
- Pool1 ve Pool2 AI server'a bağımlı değildir.
- Server kapalı olsa bile sonuç ekranı fallback metni üretebilir.
- İlk model yüklenmesinde fanlar çalışabilir ve ilk istek daha uzun sürebilir.
- JSON_PARSE_ERROR görülürse model JSON dışı cevap üretmiştir; model değiştirmek veya promptu daha da kısaltmak gerekebilir.
- `qwen2.5:3b-instruct` hızlı test, `qwen2.5:7b-instruct` kalite testi için uygundur.
- Telefon erişimi için Cloudflare Tunnel kurulumu bu görevin dışında.

## Ürün/Stant Modu: Tek Server + Cloudflare Tunnel

- Önce frontend build alınır:
  npm run build

- Sonra Node server başlatılır:
  cd server
  npm start

- Uygulama localde şu adreste açılır:
  http://localhost:8787

- Health check:
  http://localhost:8787/health

- Cloudflare Tunnel tek hedefe yönlendirilir:
  cloudflared tunnel --url http://localhost:8787

- Çıkan https://...trycloudflare.com linki QR koda çevrilir.

- Telefonların aynı Wi-Fi ağına bağlı olması gerekmez.

- Frontend ve backend aynı origin altında çalıştığı için `/api/ai-jobs` aynı domain üzerinden çalışır.
- Frontend sonuç üretimi için `/api/ai-jobs` queue sistemini kullanır.
- Eski `/api/ai-json` endpointi varsayılan olarak kapalıdır.
- Geliştirme sırasında eski endpoint geçici olarak gerekirse `ENABLE_LEGACY_AI_JSON=true` yapılabilir.
- Stant/production modunda `ENABLE_LEGACY_AI_JSON` kapalı kalmalıdır.

- Ollama, Node server ve cloudflared açık kalmalıdır.

- Kamera erişimi için Cloudflare’ın HTTPS linki kullanılmalıdır.

## Sorun Giderme (Troubleshooting)

- http://localhost:8787 açılmıyorsa:
  Önce proje kökünde npm run build çalıştırıldığından emin ol.

- /health çalışıyor ama sonuç AI metni üretmiyorsa:
  Ollama çalışıyor mu ve model yüklü mü kontrol et.

- Cloudflare linki açılıyor ama sonuç fallback’e düşüyorsa:
  server terminalindeki `/api/ai-jobs` hatalarını kontrol et.

- Kamera izni çıkmıyorsa:
  trycloudflare HTTPS linki kullanıldığından emin ol ve telefon tarayıcısında site izinlerini sıfırla.

- İlk AI sonucu yavaşsa:
  Ollama modeli ilk kez belleğe yükleniyor olabilir; etkinlik öncesi bir test çalıştırarak modeli ısıt.

## Çok Kullanıcılı Stant Kullanımı, İzolasyon ve AI Sırası

- Her tarayıcı oturumu geçici bir sessionId üretir.
- Bu sessionId kişisel veri değildir; yalnızca sıra, rate limit ve aktif job kontrolü için kullanılır.
- Kullanıcıların test state’i tarayıcı içinde bağımsız tutulur.
- Local AI ortak kaynak olduğu için FIFO job queue ile sıraya alınır.
- Yoğunluk durumunda kullanıcı fallback sonucu almak yerine sıradaki konumunu görür.
- Sırada bekleme süresi frontend timeout’una takılmaz.
- Timeout yalnızca AI üretimi başladıktan sonra geçerlidir.
- Fallback yalnızca gerçek AI hatası veya JSON üretim hatası durumunda kullanılır.
- Aynı session aynı anda birden fazla aktif AI job oluşturamaz.
- Queue dolarsa kullanıcıya "Analiz kuyruğu dolu" mesajı gösterilir.
- Legacy `/api/ai-json` endpointi varsayılan olarak kapalıdır; public ortamda queue sistemi bypass edilemez.
- Etkinlik öncesi Ollama modeli bir testle ısıtılmalıdır.

Önerilen env değerleri:

ENABLE_CORS=false
ENABLE_LEGACY_AI_JSON=false
ENABLE_DETAILED_HEALTH=false
RATE_WINDOW_MS=60000
RATE_MAX_REQUESTS=3
MAX_AI_CONCURRENT=1
MAX_AI_QUEUE=10
AI_JOB_TTL_MS=600000
AI_REQUEST_TIMEOUT_MS=30000

## Public Stant Guvenlik Modu

- Public Cloudflare linki yalnizca etkinlik suresince acik tutulmalidir.
- Eski `/api/ai-json` endpointi varsayilan olarak kapalidir.
- CORS varsayilan olarak kapalidir.
- `/health` varsayilan olarak sadece `{ "ok": true }` doner.
- Detayli health sadece gelistirme sirasinda `ENABLE_DETAILED_HEALTH=true` ile acilmalidir.
- `.env` dosyalari paylasilmamalidir.
- Firebase Security Rules yalnizca anonim skor create islemine izin vermelidir.
- Kamera goruntusu sunucuya gonderilmez.
- AI job promptlari is bittikten sonra bellekten temizlenir.
- Cloudflare tunnel terminali kapaninca public erisim kapanir.

## AI Performans Notları

- Sonuç metni için AI'a ham cevaplar yerine sıkıştırılmış kanıt paketi gönderilir.
- Kod kişisel analizi çıkarır; local AI yalnızca kısa Türkçe metinle ifade eder.
- Bu yapı timeout ve JSON bozulma riskini azaltır.
- Hedef AI cevap süresi 15-25 saniyedir.
- Timeout hedef süre değildir; yalnızca güvenlik ağıdır.
- Önerilen timeout: 60000.
- Sonuç copy üretiminde maxTokens 360 kullanılır.
- Değişiklikten sonra server mutlaka yeniden başlatılmalıdır.
- ENABLE_DETAILED_HEALTH=true ile /health içinde aiTimeoutMs kontrol edilebilir.
- Hız öncelikliyse `qwen2.5:3b-instruct` denenebilir.
- `OLLAMA_NUM_CTX=4096` stant modu için yeterlidir.
- Server loglarında `[Local AI] Completed in ms` değeri model performansını izlemek için kullanılabilir.
