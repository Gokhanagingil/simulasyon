# Mavi Vadi: yol haritası ve senaryo değerlendirmesi

Tarih: 4 Kasım 2026. Hazırlayan: Claude Code. Dal: `claude/vigilant-lamport-uvbini`, PR #4'ün başından (`7ede7bd`) devam eder.

## 1. Hedef

**Kullanıcı kararı (4 Kasım 2026):** 6 Kasım tarihi esnetilebilir; acele yok. Asıl amaç ITIL prensiplerinin uygulandığı eğlenceli bir simülasyon. Simülasyonda olay, değişiklik, talep, büyük olay ve konfigürasyon yönetimi gerçekten işletilmeli. Katılımcılar bu süreçleri öğrenmeli ve yer yer "vay be" demeli.

Simülasyonu yapay zekâ yönetir: anlatır, görev verir, soruları yanıtlar, konudan sapan sohbeti oyuna geri getirir. Bunu insansı bir ses tonu ve doğal vurgularla yapar. Yanında bir insan eğitmen bulunur ve gerektiğinde müdahale eder.

**Yetki (4 Kasım 2026):** Senaryolar gerekirse baştan yazılabilir. niles-grc.com'da kullanıcı oluşturma ve işlem yapma yetkisi verildi; kullanıcı hesabı ayrıca iletilecek.

Kabul ölçütleri:

1. Her ana süreç (olay, talep, büyük olay, değişiklik, CMDB) en az bir kez katılımcı kararıyla işletilir. Kararın sonucu ekranda ve gün sonu hikâyesinde görünür.
2. Yapay zekâ eğitmeni açılıştan kapanışa akışı tek başına yürütebilir. İnsan eğitmen her an durdurabilir, tekrar ettirebilir, atlayabilir ve devralabilir.
3. Eğitmen rol sırrını ya da doğru seçeneği açıklamaz, katılımcı yerine karar vermez.
4. En az üç "vay" anı tasarlanır ve gerçek kişilerle yapılan provada gözlenir.
5. Kabul için sentetik testlerin geçmesi yetmez: insanlarla en az bir prova yapılır ve sonucu kaydedilir.

## 2. Bugün doğrulanan durum

| Konu | Kanıt (4 Kasım) |
|---|---|
| `main` | 7 Ekim 2026'da kalmış (`d9193d0`). ITSM sürümü main'de yok. |
| PR #4 | Hâlâ açık. 15 commit, yaklaşık 40 bin satır. Baş commit `7ede7bd` (24 Ekim). |
| Testler | PR #4 başında 237 testin 236'sı geçti. Kalan biri Playwright modülünün bulunamamasından kaynaklanan ortam sorunuydu; düzeltilince hepsi geçti. |
| 42 dakikalık aday | Hiçbir commit'te yoktu, yalnız devir paketinde duruyordu. `delivery/archive/2026-10-24/` altına olduğu gibi alındı. |
| Niles | İlk turda ağ politikası `niles-grc.com` adresini engelliyordu (proxy 403). **Güncelleme (4 Kasım, ikinci oturum):** adres erişilebilir ve ortam değişkenlerindeki hesapla `POST /api/auth/login` 200 döndü. Hesap `admin` rolünde ve aktif, ITSM ve GRC alanlarına erişimi var. Kiracı kimliği, sitenin `runtime-config.js` dosyasındaki bilgi modülü izin listesindeki kiracıyla aynı değil. Varsayılan Python istemci kimliği Cloudflare tarafından engelleniyor (1010); standart bir User-Agent ile geçiyor. Kayıt okuma ve yazma henüz denenmedi. |
| Canlı yapay zekâ | Bugüne kadar yoktu; yalnızca cihazın kendi sesiyle (TTS) okunan sabit metin vardı. Bu turda sağlayıcıdan bağımsız bir çekirdek eklendi (bkz. 4). Gerçek API anahtarıyla henüz denenmedi. |

Aynı depoda birbirinden kopuk üç bölüm var:

- 240 dakikalık çok kullanıcılı atölye (12 olay, 8 rol).
- 12 dakikalık "Kırk Kişilik Söz".
- 42 dakikalık "Tek Kişilik Prova".

Kurallar ve saatler bu üç bölümde birbirinden ayrışmış durumda. Yeni ürünün tek bir senaryo omurgası olmalı.

## 3. Senaryo değerlendirmesi

### Korunacak güçlü yanlar

- **Karakterler ve mizah gerçekten iyi:** suaygırı Mümtaz, aslan Atlas, sahte onay veren Korsan papağan, Nermin Hoca ve bakıcı Elif. "Aslan artık açık ofis konseptine geçti" ya da "İkiz yatak, tek sigorta" gibi cümleler, katılımcının sonradan anlatacağı türden hikâyeler.
- **CMDB dersi güçlü:** iki pompanın aynı panoya bağlı çıkması ITIL'in en öğretici anlarından biri, "vay" anına çok uygun.
- **Bağlam iyi kurulmuş:** Korsan'ın "Onaylandı!" demesi (yetkisiz onay), tedarikçinin 30 dakikası ile ziyaretçinin 12 dakikası (SLA/UC çatışması) ve yeşil pano ile gerçek deneyim farkı. Bunlar katılımcının işyerinde yaşadığı durumlar.
- **Hizmet sonucu esnek:** tam açılış, kısmi açılış ya da gerekçeli erteleme. Tek gizli doğru cevap dayatılmıyor.

### Sorunlar

1. **Çok uzun ve parçalı.** 240 dakika ve üç ayrı sürüm var. Bir kurum eğitimi için gerçekçi aralık 90–150 dakika.
2. **Bilişsel yük yüksek.** Atölye, baskı ve SLA saati olmak üzere üç ayrı saat var. Kredi rezervi kuralları ve Niles kabulüyle ilgili savunmacı uyarılar da kural metnine karışmış. Katılımcı kuralı öğrenmekle süreci öğrenmek arasında boğuluyor.
3. **Büyük olay yalnız tek bir kart.** E03'te savaş odası, düzenli durum bildirimi, lider ataması ya da baskı hissi yaşanmıyor. En büyük "vay" fırsatı kullanılmamış.
4. **Talep ile olay ayrımı bulanık.** E02 aynı anda sponsorun kapsam değişikliği, bir hayvan kısıtı ve bir talep. Katalogdan gelen temiz bir hizmet talebi örneği yok.
5. **Değişiklik türleri karşılaştırılmıyor.** Standart, normal ve acil değişiklik aynı oyunda yan yana gelmiyor.
6. **CMDB pasif.** CI listesi gösteriliyor ama katılımcı CMDB'yi kullanarak etki analizi yapmıyor.
7. **Öğretim döngüsü örtük.** "Kısa ders → oyna → değerlendir" ritmi yok. Bu döngüyü artık yapay zekâ eğitmen kurabilir.

### Öneri: Senaryo v2 "Büyük Açılış Günü" (yaklaşık 150 dakika, 90 dakikalık kısa sürüm seçenekli)

Yeni senaryo mevcut karakterleri, hayvanları ve motoru korur ama baştan kurgulanır. Her perde şu ritimde ilerler: yapay zekâ 2–3 dakikalık bir ders anlatır, ekip oynar, ardından yapay zekâ "ne oldu, neden" sorusuyla değerlendirmeyi yürütür.

| Perde | Süre | Süreçler | Olay örgüsü | "Vay" anı |
|---|---|---|---|---|
| 0 · Açılış | 10 dk | — | Yapay zekâ hikâyeyi, rolleri ve tek kuralı anlatır. Herkes kendi rol kartını açar. | Defne her rolü adıyla çağırır ve görevini sesli verir. |
| 1 · Kapılar açılıyor | 30 dk | Hizmet masası, olay, talep, önceliklendirme | Turnike arızası. Nermin Hoca'nın tekerlekli sandalye ve rehber talebi katalogdan gelir. Aynı arıza için on ayrı çağrı düşer. Sponsor bağırarak öncelik ister. | Kuyruk canlı olarak büyür. Hizmet masası çağrıları ana olaya bağladığı an kuyruk tek kayda çöker. |
| 2 · Atlas nerede? | 35 dk | Büyük olay, acil değişiklik, iletişim | Çit alarmı çalar ve bütün ekranlar savaş odası moduna geçer. Bir lider atanmalı; her beş dakikada bir durum bildirimi gerekir. Acil değişiklik için Korsan "Onaylandı!" diye bağırır. | Kırmızı ekran ve siren efekti, Defne'nin acil ses tonu. Bildirim gecikirse Nermin Hoca "telefonla" arar. |
| 3 · Mümtaz'ın sessizliği | 45 dk | Problem, CMDB, normal değişiklik, CAB, doğrulama | Pompa üçüncü kez durur ve problem kaydı açılır. CMDB pompaları "yedekli" gösterir; etki analizi ikisinin aynı panoya bağlı olduğunu ortaya çıkarır. CAB toplanır, uygulama yapılır, saha teyidi ve Mümtaz'ın "kabulü" alınır. | CMDB haritasında panoya tıklayınca etkilenen alanın tamamı kırmızıya döner: iki pompa, Mümtaz, gözlem hizmeti. |
| 4 · Gün sonu | 20 dk | SLA raporu, bilgi, sürekli iyileştirme | Ekip kararlarından bir park hikâyesi üretilir; SLA ve deneyim karşılaştırılır. | Defne günü "belgesel" tonuyla geriye doğru anlatır ve ekibin gerçek kararlarını sırayla seslendirir. |

Kısa sürümde Perde 1 ve Perde 3 kısaltılır, Perde 2 korunur.

Senaryo, mevcut senaryo stüdyosunun JSON biçiminde yazılacak. Böylece eğitmen kod değiştirmeden düzenleyebilir.

GRC bağlantıları (yetkisiz onay kanıtı, değişiklik kaydı ve denetim izi) ana akışı bölmeden değerlendirme sorularında yer alacak. GRC sürümü ayrı ürün olarak kalır.

## 4. Yapay zekâ eğitmen: bu turda yapılanlar

Ayrıntılı kullanım için bkz. [AI-EGITMEN.md](AI-EGITMEN.md).

- **Akış betiği:** senaryodan otomatik üretilir. Açılış, bölüm geçişleri, her olayın anonsu ve kapanış bu betikte yer alır. Her parçanın bir ruh hâli (sıcak, oyunbaz, acil, ciddi, dikkat, sakin) ve sağlayıcıdan bağımsız bir ses yönergesi vardır.
- **İnsan kontrolü:** anlat, tekrar, atla, devral, geri ver, sustur ve insanın yazdığı notu yapay zekâ sesiyle okutma. Kontrolleri yalnız eğitmen kullanabilir; katılımcı yalnız altyazıyı görür ve soru sorar.
- **Soru-cevap:** Claude (`claude-opus-5-5`, düşük düşünme düzeyi, sunucu tarafı yedek model) ya da ağ gerektirmeyen ITIL bilgi tabanı kullanılır. Atölye başına model çağrısı tavanı vardır. Hata olursa sistem otomatik olarak çevrimdışı yanıtlayıcıya döner.
- **Gizli bilgi koruması (iki kat):** modele yalnız rolü olmayan bir katılımcının gördüğü bilgi gönderilir. Ayrıca yanıt, zarf/uzman/çözüm metinlerinden beş sözcük aynen kopyalıyorsa güvenli yanıtla değiştirilir.
- **Konsol (`/facilitator.html`):** salon ekranı için büyük altyazı, konuşan avatar ve acil durumda kırmızı vurgu. Tarayıcı sesiyle seslendirilir ve en doğal Türkçe ses (ör. Edge "Online (Natural)") otomatik seçilir. Otomatik akış seçeneği ve soru günlüğü de konsolda. Mobil uyumlu.
- **Doğrulama:** 14 yeni test eklendi, toplam 253 testin tamamı geçti. Yerel sunucu üzerinde Playwright ile eğitmen ve katılımcı akışı uçtan uca çalıştırıldı. Gerçek bir Claude anahtarıyla çağrı **yapılmadı**: model adaptörü taklit istemciyle (mock) test edildi. Gerçek cihazda Türkçe sesin nasıl duyulduğu **denenmedi**.

## 5. Sonraki fazlar

| Faz | İçerik | Bitti sayılması için |
|---|---|---|
| 2 | Senaryo v2'nin yazılması ve motora uyarlanması | Beş perde JSON'da hazır; her süreç bir katılımcı kararıyla işliyor; testler yeşil. **Durum (4 Kasım):** 150 dakikalık taslak hazır (beş perde, ara, 13 kart, perde dersleri, CI sahipliği); motorda uçtan uca oynanıyor. Bkz. [SENARYO-V2.md](SENARYO-V2.md). İnsan provası bekliyor. |
| 3 | "Vay" katmanı: savaş odası modu, CMDB etki haritası, gün sonu belgeseli | Üçü tarayıcıda ekran görüntüsüyle kanıtlanmış. **Durum (17 Kasım):** hazırlık tamam: kartlara canlı sahne karakterleri, ekip kararı akışı, Defne paneli ve sonuç + tartışma sorusu anlatımı eklendi. Üç "vay" ekranı henüz yok. |
| 4 | Gerçek insansı ses (TTS sağlayıcısı) ve sesli soru (mikrofon). Yönetmen modu: yapay zekâ olay yayınlamayı önerir, eğitmen tek dokunuşla onaylar. Takılan role ipucu verir. | Seçilen sesle üç örnek metnin dinleme testi; 2 saniyenin altında yanıt gecikmesi. |
| 5 | Niles entegrasyonu: Mavi Vadi tenant'ı, katalog, CI'lar, SLA politikaları, rol başına test kullanıcıları. Simülasyon Niles kaydının durumunu ve SLA ihlalini okur; Defne bunu anlatır. | Niles'ta açılan gerçek bir kaydın SLA ihlali simülasyon ekranında ve anlatımda görünüyor. |
| 6 | Prova: 8 ayrı kullanıcıyla sentetik koşu, ardından insan pilotu ve senaryoya uygun eğitmen kılavuzu | Kaydedilmiş prova sonucu ve kullanıcı geri bildirimi. |

## 6. Sizin kararınızı bekleyen konular

1. **Ses sağlayıcısı ve bütçe.** Ücretsiz seçenek, Edge'in doğal Türkçe sesleri; sınırlı tonlama yapıyor ama ek maliyeti yok. Daha insansı seçenekler ElevenLabs, OpenAI veya Google ve Azure'un nöral Türkçe sesleri; hepsi ücretli. Önerim: üç örnek metinle sesleri kör dinleme testinde karşılaştırıp siz seçmeniz.
2. **Claude API anahtarı ve aylık tavan.** Claude Pro aboneliği uygulama içi API çağrılarını karşılamaz. Kaba tahmin (doğrulanmadı): soru başına birkaç kuruş; 200 soruluk bir atölye birkaç dolar. Daha hızlı yanıt için Haiku sınıfı bir model de seçilebilir; bu tercih sizin.
3. **Yayın ortamı.** Mevcut yayın ChatGPT Sites üzerinde ve Claude oraya erişemiyor. Kod zaten Cloudflare Worker ve D1 için yazılmış; kendi Cloudflare hesabınız en kısa yol.
4. ~~**Senaryo süresi**~~ **Karar (4 Kasım 2026):** 150 dakika. Kısa sürüm şimdilik yok.
7. **Kişiler CI mı?** v1'den gelen Elif (bakıcı) ve "Yetkin rehber ekibi" CI olarak modellenmiş. Öneri: v2'de bunları CI olmaktan çıkarıp CI sahibi ve sorumlusu olarak göstermek. Niles'ta CI-ELIF test kaydı bulunduğu için karar sizde.
5. **Niles erişimi.** ~~Ağ izni ve ortam değişkenleri~~ tamamlandı; giriş doğrulandı (4 Kasım). Hesabın kiracısının Mavi Vadi eğitim alanı olup olmadığını sizin teyit etmeniz gerekiyor.
6. **PR #4.** Taslak durumda ve main'e merge yetkisi verilmedi. Bu dal PR #4'ün üzerine kuruldu. Merge kararı sizde.
