# Senaryo v2 · Büyük Açılış Günü

Durum: **taslak, Perde 0–2** (4 Kasım 2026). Paket: `content/itsm-v2.json`, kimlik `itsm-v2`, sürüm `2.0.0-taslak.1`. Plan: [YOL-HARITASI-2026-11.md](YOL-HARITASI-2026-11.md) §3.

Perde 3 (Mümtaz'ın sessizliği: problem, CMDB, CAB) ve Perde 4 (gün sonu) henüz yazılmadı. Bu nedenle paket şimdilik 75 dakika sürüyor; tam sürüm 150 dakika olacak.

## Paketi çalıştırma

```bash
SCENARIO_PACK=itsm-v2 DATABASE_PATH=./data/v2.sqlite npm run start:local
```

- Varsayılan paket hâlâ `itsm-v1`. `SCENARIO_PACK` yalnız `server/content.js` içindeki `scenarioPacks` listesinden bir değer alabilir.
- Her atölye oluşturulduğu paketi saklar. Paket değiştirirken yeni bir `DATABASE_PATH` kullanın; eski atölyeler eski paketle açılmaya devam eder.
- Cloudflare Worker girişi (`app/api/[...path]/route.ts`) hâlâ v1'i içe aktarıyor; yayın ortamı kararıyla birlikte değiştirilecek.

## Akış

Her perde aynı ritimle ilerler: **ders → oyna → değerlendir**. Ders ve değerlendirme metinleri pakette, bölümün `lesson` ve `review` alanlarında durur. Eğitmen bu metinleri kod değiştirmeden senaryo stüdyosunda düzenleyebilir.

| Perde | Dk | Ders (bölüm başı) | Kartlar | Değerlendirme (sonraki bölümün başında) |
|---|---|---|---|---|
| 0 · Açılış | 10 | Tek kural: önce hizmet, sonra kayıt, en son ekran | — | — |
| 1 · Kapılar açılıyor | 30 | İki kapı: olay ve talep; öncelik = etki × aciliyet | `A1-TURN` turnike, P2 olay (dk 12) · `A1-NERMIN` katalog talebi, P3 (dk 16) · `A1-VIP` sponsorun P1 isteği, P3 talep (dk 22) | Olay/talep ayrımı, yüksek sesin önceliğe etkisi, kuyruğa verilen mesaj |
| 2 · Atlas nerede? | 35 | Büyük olayın üç ayağı: lider, iletişim ritmi, kontrollü hız | `A2-FENCE` çit alarmı, P1 büyük olay (dk 42) · `A2-ECHG` Korsan'ın "Onaylandı!"sı, acil değişiklik (dk 46) · `A2-CALL` Nermin Hoca telefonda, iletişim görevi (dk 50) | Lider seçimi, bildirim ritmi, yetkili onay, yeniden açma kanıtı |

Kurallar:

- `A2-ECHG` ve `A2-CALL`, `A2-FENCE` yayınlanmadan gönderilemez.
- `A2-FENCE`'in en iyi kapanışı, acil değişiklik ve paydaş bildirimi tamamlanmadan kabul edilmez. Yani büyük olay, değişiklik kaydı ve iletişim olmadan kapanmaz.
- Her kartta en iyi seçenek kaydı kapatır. Her kartta en az bir zayıf seçenek de var. Bazı zayıf seçenekler hizmeti döndürür ama düşük puan alır (ör. kayıtsız yeniden başlatma). Bu, "ekran yeşil ama öğrenme kayboldu" tartışmasını açar.

## v1 ile uyum

- Rol kimlikleri (R1–R8) ve bölge kimlikleri v1 ile aynı. Motor kayıt türü yetkilerini (`server/itsm-authority.js`) ve harita bölgelerini bu kimliklere bağlıyor. Rol metinleri ise v2 için yeniden yazıldı.
- Olay kimlikleri `A1-*` / `A2-*` biçiminde. Motorun ve istemcinin v1'e özel kuralları (E02, E06, E07 vb.) v2'de bu sayede tetiklenmez. Hayvan modeli ve bilgi yaşam döngüsü bu taslakta kapalı, çünkü ikisi de Perde 3'te gerekecek.
- Hizmetler, CI'lar ve SLA politikaları v1'den aynen alındı. Niles kurulum manifestiyle (`content/niles-itsm-setup.json`) eşleşme bu sayede bozulmadı.

## Doğrulama (4 Kasım 2026)

- `test/scenario-v2.test.js` (8 test) şunları doğruluyor:
  - Paket geçerli.
  - v1 kancalarıyla çakışma yok.
  - Süreç kapsamı tam.
  - Ders ve değerlendirmeler sırayla geliyor.
  - Ders, değerlendirme ve anons metinleri gizli metinlerden beş ardışık sözcüğü tekrarlamıyor.
  - Perde 2 motorda uçtan uca oynanabiliyor.
- Yerel sunucu `SCENARIO_PACK=itsm-v2` ile açıldı. Eğitmen konsolu açılış bölümlerini ve "Tek kural" dersini sırayla anlattı ([ekran görüntüsü](senaryo-v2-ders.png)).
- İnsanlarla prova: **yapılmadı**. Katılımcı ekranında v2 kartlarının görünümü elle gözden geçirilmedi.
