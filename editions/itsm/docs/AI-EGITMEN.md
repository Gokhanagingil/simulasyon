# Yapay zekâ eğitmen (Defne)

Simülasyonu anlatan, görev veren ve soruları yanıtlayan eğitmen katmanı. Simülasyon motoru tek durum kaynağıdır. Eğitmen bu durumu okur ama kayıt açmaz, onay vermez ve puan değiştirmez.

## Kullanım

1. Eğitmen ana uygulamada giriş yapar, ardından salon bilgisayarında `/facilitator.html` sayfasını açar. Birden fazla atölye varsa üst menüden seçer ya da `?w=<atölye-id>` ekler.
2. **Bu cihaz salonun sesi** seçili olmalı. Ardından **Sesi etkinleştir** düğmesine basılır; tarayıcılar ilk sesi ancak bir tıklamayla açar. En iyi Türkçe ses Edge'de (ör. "Microsoft Emel Online (Natural)") ya da Chrome'da elde edilir.
3. **Anlat** düğmesi sıradaki hazır bölümü seslendirir. Akış betiğindeki herhangi bir hazır parça da elle seçilebilir. **Otomatik akış** açıksa yapay zekâ hazır bölümleri sırayla anlatır ve yeni bir olay yayınlandığında anonsu kendisi yapar.
4. Diğer kontroller:
   - **Tekrar:** son anlatımı yeniden okur.
   - **Atla:** sıradaki bölümü atlar.
   - **Ben devralıyorum:** yapay zekâ susar; katılımcı soruları "eğitmene iletildi" yanıtıyla insan eğitmene gider.
   - **Yapay zekâya geri ver:** akışı yapay zekâya geri verir.
   - **Sustur:** altyazıyı ve sesi kapatır.
   - **Seslendir:** eğitmenin yazdığı kısa notu seçilen tonla okutur.
5. Katılımcılar aynı sayfayı kendi cihazlarında açtığında yalnız altyazıyı görür ve soru sorabilir. Yanıt salonda sesli okunur, eğitmen ise soruyu ve yanıtı günlükte görür.

## Ana uygulamadaki Defne paneli (17 Kasım 2026)

Her ekranın sağ altında **Defne** düğmesi var. Panel şunları gösterir:

- O an anlatılan bölüm ("Şu an") ve sıradaki bölüm.
- Bu perdenin dersi.
- "Defne'ye sor" kutusu ve kişinin son soruları ile yanıtları ([mobil ekran](ux-defne-mobil.png)).
- Eğitmen için: sıradaki bölümü anlatma, devralma ve konsolu açma düğmeleri.

Panel kapalıyken Defne yeni bir şey anlattığında kısa bir önizleme belirir. Kart kapanış anlatımında önizleme doğrudan tartışma sorusunu gösterir. Konsol (`/facilitator.html`) salon ekranı için olduğu gibi duruyor; eğitmen alanında ve kontrol şeridinde bağlantısı var.

## Kart kapanınca: sonuç ve tartışma sorusu

Eğitmen bir kartın sonucunu kabul edince akış betiğinde `S-RESULT-<kart>` bölümü hazır olur. Defne kabul edilen sonucu ("Parktan haber: …") ve kartın tartışma sorusunu okur. Bu bölüm, kartın anonsundan hemen sonra sıralanır; otomatik akış açıksa kendiliğinden anlatılır.

## Soru yanıtlama

- Modele giden bağlam artık bu perdenin dersini, paketin herkese açık rehber kartlarını ve kapanmış kartların tartışma sorusunu da içeriyor. Rol zarfları, beklenen çözüm ve sonuç metinleri yine gitmiyor; testler bunu denetliyor.
- Aynı katılımcının son iki sorusu ve yanıtı (20 dakika içinde) önceki mesajlar olarak gönderilir; "peki ya talep?" gibi devam soruları anlaşılır. Başka katılımcının geçmişi karışmaz.
- Çevrimdışı bilgi tabanına CI sahipliği, acil değişiklik, geçici ve kalıcı çözüm, yeşil pano (karpuz etkisi), olay iletişimi ve karar yetkisi konuları eklendi. Konu bulunamazsa paketin rehber kartlarından en ilgilisi kısaca okunur; "bu perdenin dersi" sorusuna ders özeti verilir; "şimdi ne yapmalıyım" sorusu açık kayıtların adlarıyla yanıtlanır.
- Düzeltilen hatalar: "CI" Türkçe küçük harfte "cı" olduğu için CMDB soruları eşleşmiyordu. "Acil değişiklik nasıl onaylanır?" gibi bilgi soruları "onay isteme" sanılıp geri çevriliyordu. "Değişiklik nedir?" yanıtı bir rol zarfıyla beş sözcük örtüştüğü için gizli bilgi filtresine takılıyordu.

## Perde dersleri ve değerlendirmeler

Senaryo paketindeki bir bölüm `lesson` ve `review` alanları taşıyabilir. Her biri `{ "title", "text", "mood" }` biçimindedir; `mood` isteğe bağlıdır ve sıcak, oyunbaz, acil, ciddi, dikkat ya da sakin olabilir.

- Akış betiği bu alanlardan otomatik bölüm üretir: **ders → oyna → değerlendir**.
- İlk bölümün dersi açılışın sonunda okunur.
- Diğer bölümlerin dersi, bölüm anonsunun hemen ardından gelir.
- Bir bölümün değerlendirmesi, sonraki bölüm başladığında anonstan önce okunur. Son bölümün değerlendirmesi kapanıştan önce gelir.
- Bu alanları taşımayan paketlerde (ör. `itsm-v1`) akış değişmez.

Ders metinleri herkese açıktır. Bu yüzden doğru seçeneği söylemez, yalnız kavramı anlatır. `test/scenario-v2.test.js`, metinlerin rol zarflarından, beklenen çözümlerden ve seçenek sonuçlarından beş ardışık sözcüğü tekrarlamadığını denetler. Örnek paket: [SENARYO-V2.md](SENARYO-V2.md).

## Yapılandırma

| Değişken | Anlamı | Varsayılan |
|---|---|---|
| `ANTHROPIC_API_KEY` | Tanımlıysa sorular Claude ile yanıtlanır. | Tanımsız: çevrimdışı ITIL bilgi tabanı |
| `FACILITATOR_MODEL` | Claude model kimliği | `claude-opus-5-5` |
| `FACILITATOR_MAX_CALLS` | Atölye başına model çağrısı tavanı; aşılınca çevrimdışı yanıtlayıcı devreye girer | `150` |
| `FACILITATOR_NAME` | Eğitmenin adı | `Defne` |
| `SCENARIO_PACK` | Yerel sunucunun senaryo paketi (`itsm-v1` veya `itsm-v2`) | `itsm-v1` |

Yerelde bu değişkenler ortamdan okunur (`server/index.js`). Cloudflare Worker'da ise Worker değişkeni ya da secret olarak tanımlanır (`app/api/[...path]/route.ts`). Anahtarlar Git'e eklenmez.

Model çağrısının ayarları:

- Düşük düşünme düzeyi (`effort: low`), kısa sesli yanıt için.
- Önbelleğe alınan sabit sistem talimatı.
- Reddedilme durumunda sunucu tarafında yedek modele geçiş (`fallbacks: "default"`).
- 20 saniyelik zaman aşımı.

Hata, ret ya da tavan aşımında sistem çevrimdışı yanıtlayıcıya geçer ve bunu günlükte "yedek" olarak işaretler.

## Sınırlar ve korumalar

- Modele yalnız rolü olmayan bir katılımcının görebildiği bilgi gider: saat, bölüm, rollerin ortak hedefleri ve yayınlanmış olayların herkese açık metni. Rol zarfları, uzman bilgisi, beklenen çözüm ve seçenek sonuçları hiç gönderilmez.
- Yanıt bu gizli metinlerden ardışık beş sözcüğü aynen içeriyorsa, katılımcıya güvenli bir yanıt verilir ve olay eğitmen günlüğünde işaretlenir.
- Karar ya da onay isteyen sorular kibarca geri çevrilir ("kararı kim verir, hangi kanıt gerekir?"). Eğitmen kararı gerektiren konular insana aktarılır.
- Katılımcı başına 4 saniyede bir soru sorulabilir; soru en fazla 500 karakter olabilir.

## Bilinen eksikler (17 Kasım 2026)

- Gerçek bir Claude anahtarıyla çağrı yapılmadı; adaptör taklit istemciyle (mock) test edildi.
- Ses şu an tarayıcının konuşma sentezi. İnsansı tonlama için ücretli bir TTS sağlayıcısı kararı bekleniyor (bkz. [yol haritası](YOL-HARITASI-2026-11.md)).
- Mikrofonla sesli soru yok.
- Yapay zekâ olay yayınlamayı önermiyor ("yönetmen modu" Faz 4'te).
