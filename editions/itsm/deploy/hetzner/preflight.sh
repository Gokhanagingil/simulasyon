#!/usr/bin/env bash
# Mavi Vadi ITSM · salt-okur ön kontrol.
# Sunucuda hiçbir şeyi değiştirmez: yalnız okur ve rapor eder. Sorun varsa sıfır olmayan kodla çıkar.
# Kullanım: ./preflight.sh            (Cloudflare Tunnel ile)
#           ./preflight.sh --no-tunnel (yalnız uygulama; dışarıya açılmaz)
set -uo pipefail
cd "$(dirname "$0")"

PROJECT=mavi-vadi-itsm
TUNNEL=1
[ "${1:-}" = "--no-tunnel" ] && TUNNEL=0
fail=0
ok()   { printf '  ✓ %s\n' "$1"; }
bad()  { printf '  ✗ %s\n' "$1"; fail=1; }
note() { printf '  · %s\n' "$1"; }

# .env değerini çalıştırmadan okur (dosya kaynak olarak yüklenmez).
envval() { grep -E "^$1=" .env 2>/dev/null | tail -n1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//'; }

echo "Mavi Vadi ITSM ön kontrol (salt okur) · $(hostname) · $(date '+%Y-%m-%d %H:%M:%S')"

echo "1) Docker"
if ! command -v docker >/dev/null 2>&1; then
  bad "Docker kurulu değil. Docker kurulumu sunucunun ağ (iptables) kurallarını değiştirebilir; bu paket kurulum yapmaz. Önce karar verin."
  exit 1
fi
if ! docker info >/dev/null 2>&1; then
  bad "Docker servisine erişilemiyor. Komutu docker grubundaki bir kullanıcıyla ya da sudo ile çalıştırın."
  exit 1
fi
ok "Docker $(docker version --format '{{.Server.Version}}' 2>/dev/null)"
if docker compose version >/dev/null 2>&1; then ok "$(docker compose version | head -n1)"; else bad "docker compose eklentisi yok."; fi

echo "2) Ayar dosyası (.env)"
if [ ! -f .env ]; then
  bad ".env yok. Oluşturun: cp .env.example .env && chmod 600 .env"
else
  perm=$(stat -c %a .env 2>/dev/null || stat -f %Lp .env)
  case "$perm" in 600|400) ok ".env izinleri $perm";; *) bad ".env izinleri $perm; parola içerdiği için chmod 600 .env yapın.";; esac
  pw=$(envval ADMIN_PASSWORD)
  if [ "${#pw}" -ge 16 ]; then ok "ADMIN_PASSWORD tanımlı (${#pw} karakter)"; else bad "ADMIN_PASSWORD en az 16 karakter olmalı."; fi
  pack=$(envval SCENARIO_PACK); pack=${pack:-itsm-v2}
  case "$pack" in itsm-v1|itsm-v2) ok "Senaryo paketi: $pack";; *) bad "SCENARIO_PACK yalnız itsm-v1 veya itsm-v2 olabilir.";; esac
  if [ "$TUNNEL" = 1 ]; then
    tok=$(envval CLOUDFLARE_TUNNEL_TOKEN)
    if [ "${#tok}" -ge 40 ]; then ok "CLOUDFLARE_TUNNEL_TOKEN tanımlı"; else bad "CLOUDFLARE_TUNNEL_TOKEN boş veya kısa."; fi
  fi
  if [ -n "$(envval ANTHROPIC_API_KEY)" ]; then note "ANTHROPIC_API_KEY tanımlı: Defne Claude ile yanıtlar."; else note "ANTHROPIC_API_KEY boş: Defne çevrimdışı bilgi tabanıyla yanıtlar."; fi
fi

echo "3) Ad çakışması (bu projeye ait olmayan kaynaklar)"
ours="label=com.docker.compose.project=$PROJECT"
mine=$(docker ps -a --filter "$ours" --format '{{.Names}}' | tr '\n' ' ')
[ -n "$mine" ] && note "Önceki kurulum bulundu (güncellenecek): $mine"
clash=$(docker ps -a --format '{{.Names}} {{.Label "com.docker.compose.project"}}' | awk -v p="$PROJECT" '$1 ~ "^"p && $2 != p {print $1}')
[ -n "$clash" ] && bad "Bu projeye ait olmayan, adı $PROJECT ile başlayan konteyner var: $clash" || ok "Konteyner adlarında çakışma yok"
for net in "${PROJECT}_internal"; do
  if docker network inspect "$net" >/dev/null 2>&1; then
    owner=$(docker network inspect -f '{{index .Labels "com.docker.compose.project"}}' "$net")
    [ "$owner" = "$PROJECT" ] && note "Ağ $net zaten bu projeye ait" || bad "Ağ $net başka bir projeye ait"
  else ok "Ağ adı boş: $net"; fi
done
if docker volume inspect "${PROJECT}_data" >/dev/null 2>&1; then
  owner=$(docker volume inspect -f '{{index .Labels "com.docker.compose.project"}}' "${PROJECT}_data")
  [ "$owner" = "$PROJECT" ] && note "Veri hacmi ${PROJECT}_data mevcut; veriler korunur" || bad "Hacim ${PROJECT}_data başka bir projeye ait"
else ok "Veri hacmi adı boş: ${PROJECT}_data"; fi

echo "4) Kaynaklar"
root=$(docker info --format '{{.DockerRootDir}}' 2>/dev/null || echo /var/lib/docker)
free_kb=$(df -Pk "$root" 2>/dev/null | awk 'NR==2{print $4}')
if [ -n "$free_kb" ] && [ "$free_kb" -ge 3145728 ]; then ok "Docker diskinde $((free_kb/1048576)) GB boş"; else bad "Docker diskinde 3 GB'tan az boş alan var ($root)."; fi
mem_kb=$(awk '/MemAvailable/{print $2}' /proc/meminfo 2>/dev/null)
if [ -n "$mem_kb" ] && [ "$mem_kb" -ge 716800 ]; then ok "Kullanılabilir bellek $((mem_kb/1024)) MB (uygulama en fazla 512 MB + tünel 128 MB)"; else bad "Kullanılabilir bellek 700 MB'tan az."; fi

echo "5) Diğer uygulamalar (yalnız sayılır, dokunulmaz)"
others=$(docker ps --format '{{.Label "com.docker.compose.project"}}' | grep -vc "^$PROJECT$" || true)
note "Şu an çalışan diğer konteyner sayısı: $others"

echo
if [ "$fail" = 0 ]; then echo "Ön kontrol GEÇTİ."; else echo "Ön kontrol BAŞARISIZ. Yukarıdaki ✗ satırlarını düzeltin; hiçbir şey değiştirilmedi."; fi
exit "$fail"
