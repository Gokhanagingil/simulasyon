# Mavi Vadi ITSM · Hetzner sunucusunda yayın

Bu paket simülasyonu, GRC portalının çalıştığı Hetzner sunucusunda **mevcut uygulamalara dokunmadan** yayınlar. Dış erişim için Cloudflare Tunnel kullanır; sunucuda port açılmaz, mevcut ters vekil ve güvenlik duvarı değiştirilmez.

## Neye dokunur, neye dokunmaz

**Dokunmaz:**
- Çalışan konteynerler, onların ağları ve veri hacimleri.
- Ters vekil (nginx, caddy, traefik) ayarları ve yeniden yüklemesi.
- Güvenlik duvarı ve açık portlar.
- Docker servis ayarları; Docker yeniden başlatılmaz.
- Mevcut DNS kayıtları. Yeni bir alt alan adı kullanılır.
- `docker system prune` gibi toplu temizlik komutları hiç kullanılmaz.

**Kendisine ait olarak oluşturur** (hepsinin adı `mavi-vadi-itsm` ile başlar):
- `mavi-vadi-itsm-app-1` ve `mavi-vadi-itsm-tunnel-1` konteynerleri.
- `mavi-vadi-itsm_internal` ağı.
- `mavi-vadi-itsm_data` veri hacmi.
- `mavi-vadi-itsm:local` imajı.

**Paylaşılan ama sınırlanan:**
- Uygulama en fazla 1 CPU, 512 MB bellek ve 200 işlem kullanabilir; tünel 0,5 CPU ve 128 MB ile sınırlı.
- İlk derleme yaklaşık bir dakika CPU kullanır ve yaklaşık 250 MB disk tutar.
- Docker yeni ağ için kendi iç ağ kuralını ekler; mevcut kurallar değişmez.

**Güvenlik ayarları:**
- Konteynerin kök dosya sistemi salt okunur.
- Uygulama `node` kullanıcısıyla çalışır.
- Linux yetkilerinin tümü kaldırılmıştır ve yetki yükseltme kapalıdır.

**Kurulum sonrası doğrulama:** `deploy.sh`, kurulumdan önce ve sonra bu projeye ait olmayan bütün konteynerlerin, ağların ve hacimlerin anlık görüntüsünü alır ve ikisini karşılaştırır. Fark varsa ekrana yazar.

## Ön koşullar

1. **Docker ve compose eklentisi:** Sunucuda Docker ve `docker compose` eklentisi zaten kurulu olmalı. Kurulu değilse `preflight.sh` durur. Docker'ı sonradan kurmak ağ kurallarını değiştirebileceği için bu paket kurulum yapmaz; önce karar vermek gerekir.
2. **Cloudflare hesabı:** `niles-grc.com` alan adının bulunduğu Cloudflare hesabına erişim.
3. **Yeni alt alan adı:** Örneğin `itsm.niles-grc.com`. Bu ad Cloudflare DNS listesinde **daha önce kullanılmamış** olmalı.

## Kurulum

### 1. Cloudflare tüneli

Cloudflare panelinde, menü adları zamanla değişebilir:

1. **Zero Trust → Networks → Tunnels → Create a tunnel** yolunu izleyin, tür olarak **Cloudflared**'ı seçin ve adı `mavi-vadi-itsm` yapın.
2. Kurulum ekranında ortam olarak **Docker**'ı seçin. Gösterilen komuttaki uzun belirteci (`--token` sonrası) kopyalayın. Komutu çalıştırmayın; belirteci yalnız `.env` dosyasına koyacaksınız.
3. **Public hostname** (bazı panellerde "Published application routes") ekleyin:
   - Alt alan adı: `itsm`
   - Alan adı: `niles-grc.com`
   - Hizmet türü: `HTTP`
   - Adres: `app:3000`

Cloudflare yalnız bu yeni alt alan adı için kayıt oluşturur; `niles-grc.com` ve diğer kayıtlar değişmez.

### 2. Sunucuda yeni bir klasör

Mevcut uygulamaların klasörlerinden ayrı bir yer kullanın:

```bash
sudo mkdir -p /opt/mavi-vadi-itsm && sudo chown "$USER" /opt/mavi-vadi-itsm
```

```bash
git clone --branch claude/vigilant-lamport-uvbini https://github.com/Gokhanagingil/simulasyon.git /opt/mavi-vadi-itsm
```

Depo özelse GitHub, kullanıcı adı ve parola yerine yalnız okuma yetkili bir erişim belirteci ister. Dilerseniz depoyu kendi bilgisayarınızdan `scp` ile de kopyalayabilirsiniz.

### 3. Ayar dosyası

```bash
cd /opt/mavi-vadi-itsm/editions/itsm/deploy/hetzner
```

```bash
cp .env.example .env && chmod 600 .env
```

`.env` içinde şunları doldurun:
- `ADMIN_PASSWORD`: en az 16 karakter.
- `CLOUDFLARE_TUNNEL_TOKEN`: 1. adımda kopyaladığınız belirteç.
- `ANTHROPIC_API_KEY` (isteğe bağlı): doldurursanız Defne soruları Claude ile yanıtlar.

### 4. Salt-okur ön kontrol

Bu adım hiçbir şeyi değiştirmez.

```bash
./preflight.sh
```

### 5. Kurulum

```bash
./deploy.sh
```

Betik sırasıyla şunları yapar:
1. Ön kontrolü tekrar çalıştırır.
2. Diğer kaynakların anlık görüntüsünü alır.
3. Yalnız bu projeyi derleyip başlatır.
4. Sağlık kontrolünü, ağ yalıtımını ve açık port olmadığını doğrular.
5. Diğer kaynakların değişmediğini karşılaştırır.

### 6. Açın

`https://itsm.niles-grc.com` adresini açın. Eğitmen hesabı `.env` içindeki `ADMIN_USERNAME` ve `ADMIN_PASSWORD` ile girer. Eğitmen alanındaki "Örnek hesapları hazırla" düğmesi sekiz prova rolü oluşturur.

## Güncelleme

```bash
cd /opt/mavi-vadi-itsm && git pull
```

```bash
editions/itsm/deploy/hetzner/deploy.sh
```

Veriler `mavi-vadi-itsm_data` hacminde kalır.

## Kayıtlar ve yedek

```bash
docker compose -p mavi-vadi-itsm logs --tail 50 app
```

```bash
docker compose -p mavi-vadi-itsm cp app:/app/data ./yedek-$(date +%Y%m%d)
```

## Kaldırma

```bash
./remove.sh
```

Bu komut konteynerleri ve ağı kaldırır; veri hacmi korunur.

```bash
./remove.sh --purge
```

Bu komut onay istedikten sonra veri hacmini ve imajı da siler. Tüneli tamamen kapatmak için Cloudflare panelinden de silin.

## Kuruma özel ayarlar

Sunucuya özel bir değişiklik gerekirse aynı klasörde `compose.override.yaml` dosyası oluşturun; `deploy.sh` onu otomatik ekler ve dosya Git'e girmez. Örneğin, TLS'i araya giren bir kurumsal vekil arkasında derlerken npm için kök sertifika vermek:

```yaml
services:
  app:
    build:
      secrets: [npm_ca]
secrets:
  npm_ca:
    file: ./.state/ca.crt
```

## Doğrulama (17 Kasım 2026, bulut deneme ortamı)

Paket gerçek Docker 29.9 ve Compose 5.6 ile, GRC portalını temsil eden sahte bir konteyner, ağ ve hacim yanında denendi.

- **Ön kontrol:** Geçti. Belirteç boşken tünel modunda doğru şekilde durdu.
- **Kurulum:** Uygulama sağlıklı çalıştı. Yalnız `mavi-vadi-itsm_internal` ağına bağlıydı ve sunucuda port yayınlamadı. Diğer konteyner, ağ ve hacimler değişmedi.
- **Tünelin göreceği adres (`http://app:3000`):**
  - Sağlık kontrolü 200 döndü.
  - Paket özeti `itsm-v2`, 13 kart ve 150 dakika olarak geldi.
  - Eğitmen girişi 200 döndü ve oturum çerezi `Secure` olarak işaretlendi.
- **Güvenlik ayarları:** Uygulama `node` kullanıcısıyla, salt okunur kök dosya sistemiyle, tüm yetkiler kaldırılmış ve 512 MB / 1 CPU / 200 işlem sınırıyla çalıştı. Claude SDK imajda bulunuyordu.
- **İkinci çalıştırma (güncelleme):** Önceki kurulumu buldu ve sahte konteyner değişmedi.
- **Kaldırma ve yeniden kurulum:** Veri hacmi korundu, sahte konteyner hiç yeniden başlamadı ve eğitmen girişi yeniden kurulumdan sonra da çalıştı.
- **Denenmeyenler:**
  - Gerçek Cloudflare tüneli; bir belirteç gerekiyor, yapılandırması yalnız doğrulandı.
  - Gerçek Hetzner sunucusu; bu ortamdan erişim yok.
