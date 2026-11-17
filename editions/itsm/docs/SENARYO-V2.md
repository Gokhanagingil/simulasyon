# Senaryo v2 · Büyük Açılış Günü

Durum: **150 dakikalık taslak** (güncelleme 17 Kasım 2026). Paket: `content/itsm-v2.json`, kimlik `itsm-v2`, sürüm `2.0.0-taslak.3`. Plan: [YOL-HARITASI-2026-11.md](YOL-HARITASI-2026-11.md) §3.

**Kullanıcı kararı (4 Kasım 2026):** 150 dakikalık sürüm. 90 dakikalık kısa sürüm şimdilik yapılmayacak.

## Paketi çalıştırma

```bash
SCENARIO_PACK=itsm-v2 DATABASE_PATH=./data/v2.sqlite npm run start:local
```

- Varsayılan paket hâlâ `itsm-v1`. `SCENARIO_PACK` yalnız `server/content.js` içindeki `scenarioPacks` listesinden bir değer alabilir.
- Her atölye oluşturulduğu paketi saklar. Paket değiştirirken yeni bir `DATABASE_PATH` kullanın; eski atölyeler eski paketle açılmaya devam eder.
- Cloudflare Worker girişi (`app/api/[...path]/route.ts`) hâlâ v1'i içe aktarıyor; yayın ortamı kararıyla birlikte değiştirilecek.

## Akış

Her perde aynı ritimle ilerler: **ders → oyna → değerlendir**. Ders ve değerlendirme metinleri pakette, bölümün `lesson` ve `review` alanlarında durur; senaryo stüdyosunda kod değiştirmeden düzenlenebilir.

| Perde | Dakika | Ders | Kartlar (dakika) |
|---|---|---|---|
| 0 · Açılış | 0–10 | Tek kural: önce hizmet, sonra kayıt, en son ekran | — |
| 1 · Kapılar açılıyor | 10–40 | İki kapı: olay ve talep; öncelik = etki × aciliyet | `A1-TURN` turnike, P2 olay (12) · `A1-NERMIN` katalog talebi (16) · `A1-VIP` sponsor baskısı (22) |
| 2 · Atlas nerede? | 40–75 | Büyük olayın üç ayağı: lider, iletişim ritmi, kontrollü hız | `A2-FENCE` çit, P1 büyük olay (42) · `A2-ECHG` acil değişiklik (46) · `A2-CALL` paydaş bildirimi (50) |
| Ara | 75–85 | — (Perde 2 değerlendirmesi aradan önce okunur) | — |
| 3 · Mümtaz'ın sessizliği | 85–130 | Haritanın sahibi: problem, CMDB ilişkileri, CI sahipliği, normal değişiklik | `A3-PUMP` pompa, olay ve geçici çözüm (87) · `A3-PRB` problem ve etki analizi (93) · `A3-CAB` normal değişiklik ve kurul (103) · `A3-CMDB` CMDB'yi CI sahibi doğrular (115) |
| 4 · Gün sonu | 130–150 | Sayılar ve hikâye: SLA ile deneyim, bilgi aktarımı, tek iyileştirme | `A4-SLA` yeşil pano raporu (132) · `A4-KB` yarınki vardiyaya bilgi (136) · `A4-CSI` tek iyileştirme, final (142) |

Kapanış zincirleri (en iyi sonuç ancak şunlardan sonra kabul edilir):

- `A2-FENCE` (büyük olay): önce `A2-ECHG` (yetkili acil değişiklik) ve `A2-CALL` (paydaş bildirimi) tamamlanmalı.
- `A3-PRB` (problem): önce `A3-CAB` (kalıcı düzeltme) tamamlanmalı.
- `A3-CAB` (değişiklik): önce `A3-CMDB` (CI sahibinin kaydı doğrulaması) tamamlanmalı.
- `A3-PUMP` (olay): geçici çözümle kapanır; problemi beklemez. Olay ile problem arasındaki fark bu.

Kartların hepsi kapanıp final kartı (`A4-CSI`) da tamamlanınca motor finali açar. Eğitmen bu noktada Perde 4 değerlendirmesini ve kapanışı okur.

## CMDB ve CI sahipliği

- **Her CI'nın bir sahibi var.** Sahip, `cis[].owner` alanında bir rol olarak tutulur ve tanımlıysa gerçek bir rol olmak zorundadır (`server/scenario-config.js`).
  - Teknik bakım (R4): turnike, ağ, sensör, pompalar, B1, PA-1.
  - Saha ve hayvan bakımı (R3): çit, habitat, Elif ve üç hayvan.
  - Hizmet masası (R2): portal ve rehber ekibi.
- **Sahiplik arayüzde görünüyor.** Hizmet ve varlıklar ekranındaki CMDB ilişki tablosuna "CI sahibi" sütunu eklendi ([ekran görüntüsü](senaryo-v2-cmdb-sahip.png)). Hayvan kartları sahibi zaten gösteriyordu.
- **Perde 3'ün dersi sahipliğe bağlı.** Hikâye şöyle:
  - "Yedek pompa" geçen yıl en yakın panoya bağlanmış ve bu kararı hiçbir CI sahibine soran olmamış.
  - Etki analizi kurula kimlerin çağrılacağını belirler.
  - Değişiklik ancak CI sahibi CMDB kaydını doğruladıktan sonra kapanır.
- **Etki analizi:** `public/cmdb-impact.js` bir CI'dan başlayıp ona bağlı CI'ları, hizmetleri ve sahiplerini bulur. Yalnız pakette kayıtlı ilişkileri izler.
  - Testler senaryo metninin veriyle tutarlı olduğunu bu fonksiyonla denetler: B1 arızası 15 CI'nın 12'sini ve 5 hizmetin hepsini etkiler; kurulda üç CI sahibi (R2, R3, R4) bulunmalıdır.
  - Faz 3'teki CMDB etki haritası da bu fonksiyonu kullanacak.

## Bir kartın akışı (17 Kasım 2026)

1. Eğitmen kartı gönderir. Defne kartı anonslar; katılımcı ekranında kartın karakteri (ör. 🦁 Atlas, 🤵 Bay Kaan) kendi repliğiyle canlı sahnede görünür.
2. Sorumlu rol kaydı açar ve üstlenir. **Ekip kararı** bölümünde kartın seçeneklerini görür, ekiple konuşup birini işaretler ve gerekçesini yazar ([ekran](ux-ekip-karari.png)).
   - Katılımcı yalnız seçenek başlıklarını görür. Sonuç metni, puan ve beklenen çözüm sunucudan hiç gelmez.
3. Eğitmenin kabul formunda ekibin önerisi seçili ve gerekçesi doldurulmuş gelir; tek tıkla kabul eder ya da başka bir sonuç seçer ([ekran](ux-egitmen-kabul.png)).
4. Kart kapanınca Defne sonucu ve kartın tartışma sorusunu anlatır. Katılımcı ekranında kısa önizleme olarak da görünür ([ekran](ux-defne-onizleme.png)); kayıt penceresinde "Ekipçe tartışın" kartı belirir.
5. Gün sonu hikâyesinde her kartın hikâye satırı (`storyLine`) ve tartışma sorusu yer alır.

Pakete eklenen isteğe bağlı alanlar:

- `welcome`: giriş ekranındaki üst satır, kısa metin ve alıntı.
- `events[].scene`: canlı sahnedeki karakter, simge ve replik.
- `events[].storyLine`: gün sonu hikâyesindeki kısa satır.

Bu alanların hepsi katılımcıya açıktır. Testler, gizli rol metinleri, beklenen çözümler ve sonuçlardan beş ardışık sözcük tekrar etmediklerini denetler.

## v1 ile uyum

- Rol kimlikleri (R1–R8) ve bölge kimlikleri v1 ile aynı. Motor kayıt türü yetkilerini (`server/itsm-authority.js`) ve harita bölgelerini bu kimliklere bağlıyor. Rol metinleri v2 için yeniden yazıldı.
- Olay kimlikleri `A1-*` … `A4-*` biçiminde, böylece motorun ve istemcinin v1'e özel kuralları (E02, E06, E07 vb.) tetiklenmez.
- v1'deki pompa laboratuvarı (kredi, baskı saati, teknisyen işleri) v2'de kullanılmıyor. Bu bilinçli bir tercih: yol haritasındaki "üç saat, bilişsel yük" sorununu azaltıyor.
- Hayvan modeli ve bilgi yaşam döngüsü (`learningModel`) kapalı. Perde 3 ve 4'teki kararları eğitmen, ekibin gerekçesine göre değerlendirir.
- Hizmetler, CI'lar ve SLA politikaları v1'den alındı; v2 bunlara yalnız CI sahiplerini ekliyor. Niles'taki 15 test CI'sıyla eşleşme bu sayede korunuyor.

## Bilinen eksikler

- CMDB etki haritası, savaş odası modu ve gün sonu belgeseli henüz yok (Faz 3).
- İnsanlarla prova yapılmadı.
- Katılımcı ekranında v2 kartlarının tamamı elle gözden geçirilmedi.

## Doğrulama (4 ve 17 Kasım 2026)

- `test/scenario-v2.test.js` (10 test) şunları doğruluyor:
  - Paket geçerli ve 150 dakika.
  - Her perdede süreç kapsamı tam.
  - Kapanış zincirleri doğru.
  - CI sahipliği ve etki analizi senaryo metniyle tutarlı.
  - Ders → oyna → değerlendir sırası doğru.
  - Ders, değerlendirme ve anons metinleri gizli metinlerden beş ardışık sözcüğü tekrarlamıyor.
  - **Bütün gün motorda uçtan uca oynanıyor:** 13 kart en iyi sonuçla kapanıyor, final açılıyor, puan 65/65 ve eğitmen kapanış bölümlerine geçiyor.
- Yerel sunucu `SCENARIO_PACK=itsm-v2` ile açıldı:
  - Eğitmen konsolu açılışı ve "Tek kural" dersini anlattı ([ekran görüntüsü](senaryo-v2-ders.png)).
  - CMDB tablosu CI sahiplerini gösterdi.
- 17 Kasım: `test/experience-v2.test.js` (9 test) ekip kararını, Defne'nin sonuç anlatımını, pakete duyarlı arayüz verisini ve soru yanıtlamayı uçtan uca doğruluyor. Yerel sunucuda Playwright turuyla katılımcı (masaüstü ve mobil) ve eğitmen akışı gezildi.
