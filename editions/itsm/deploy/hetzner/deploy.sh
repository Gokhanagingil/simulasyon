#!/usr/bin/env bash
# Mavi Vadi ITSM · kurulum ve güncelleme.
# Yalnız mavi-vadi-itsm projesinin konteynerlerini oluşturur/günceller. Diğer konteynerlere, ağlara,
# hacimlere, ters vekile ve güvenlik duvarına dokunmaz. Sonunda diğer konteynerlerin değişmediğini doğrular.
# Kullanım: ./deploy.sh             (Cloudflare Tunnel ile)
#           ./deploy.sh --no-tunnel (yalnız uygulama; deneme için)
set -euo pipefail
cd "$(dirname "$0")"

PROJECT=mavi-vadi-itsm
ARGS=()
PROFILE=(--profile tunnel)
if [ "${1:-}" = "--no-tunnel" ]; then ARGS=(--no-tunnel); PROFILE=(); fi
FILES=(-f compose.yaml)
# Kuruluma özel ayarlar (Git'e girmez) varsa eklenir; örnek: deploy/hetzner/README.md
[ -f compose.override.yaml ] && FILES+=(-f compose.override.yaml)
compose() { docker compose --project-name "$PROJECT" --env-file .env "${FILES[@]}" "${PROFILE[@]}" "$@"; }

# Bu projeye ait olmayan her şeyin anlık görüntüsü: kimlik, imaj, oluşturma zamanı, durum; ağlar ve hacimler.
snapshot() {
  docker ps -a --no-trunc --format '{{.ID}} {{.Image}} {{.CreatedAt}} {{.State}} {{.Names}} {{.Label "com.docker.compose.project"}}' \
    | awk -v p="$PROJECT" '$NF != p' | sort
  docker network ls --no-trunc --format 'network {{.ID}} {{.Name}}' | grep -v " ${PROJECT}_" | sort
  docker volume ls --format 'volume {{.Name}}' | grep -v " ${PROJECT}_" | sort
}

./preflight.sh "${ARGS[@]}"

mkdir -p .state
snapshot > .state/before.txt
echo
echo "Derleniyor ve başlatılıyor (yalnız $PROJECT)…"
compose up -d --build

echo "Uygulamanın sağlık kontrolü bekleniyor…"
app=$(compose ps -q app)
for _ in $(seq 1 45); do
  status=$(docker inspect -f '{{.State.Health.Status}}' "$app" 2>/dev/null || echo starting)
  [ "$status" = healthy ] && break
  sleep 2
done
if [ "$status" != healthy ]; then
  echo "Uygulama sağlıklı duruma geçmedi ($status). Son kayıtlar:"; compose logs --tail 40 app; exit 1
fi
echo "  ✓ Uygulama sağlıklı"

nets=$(docker inspect -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}' "$app")
[ "$(echo $nets)" = "${PROJECT}_internal" ] && echo "  ✓ Uygulama yalnız kendi ağında: $nets" || { echo "  ✗ Beklenmeyen ağ bağlantısı: $nets"; exit 1; }
ports=$(docker port "$app" || true)
[ -z "$ports" ] && echo "  ✓ Sunucuda açılan port yok" || echo "  ! Yayınlanan port: $ports"

snapshot > .state/after.txt
if diff -u .state/before.txt .state/after.txt > .state/diff.txt; then
  echo "  ✓ Diğer uygulamalar değişmedi: $(grep -vc '^network\|^volume' .state/before.txt) konteyner, ağlar ve hacimler aynı."
else
  echo "  ! Bu projeye ait olmayan kaynaklarda fark görüldü (zamanlanmış bir iş de olabilir). Ayrıntı: deploy/hetzner/.state/diff.txt"
  cat .state/diff.txt
fi

if [ ${#PROFILE[@]} -gt 0 ]; then
  echo "Tünel durumu (son satırlar):"
  sleep 5; compose logs --tail 8 tunnel | sed 's/^/    /'
fi
echo
echo "Hazır. Eğitmen girişi: .env içindeki ADMIN_USERNAME ve ADMIN_PASSWORD."
