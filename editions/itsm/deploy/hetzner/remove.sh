#!/usr/bin/env bash
# Mavi Vadi ITSM · kaldırma. Yalnız bu projenin konteynerlerini ve ağını kaldırır.
# Varsayılan olarak veri hacmi korunur. --purge verilirse hacim ve yerel imaj da silinir (onay ister).
# Hiçbir zaman "docker system prune" ya da başka projelere ait kaynak silme komutu kullanmaz.
set -euo pipefail
cd "$(dirname "$0")"
PROJECT=mavi-vadi-itsm

docker compose --project-name "$PROJECT" -f compose.yaml --profile tunnel down --remove-orphans
echo "Konteynerler ve ${PROJECT}_internal ağı kaldırıldı. Veri hacmi ${PROJECT}_data korunuyor."

if [ "${1:-}" = "--purge" ]; then
  read -r -p "${PROJECT}_data hacmindeki tüm atölye verileri silinecek. Onaylıyor musunuz? (evet/hayır) " answer
  if [ "$answer" = "evet" ]; then
    docker volume rm "${PROJECT}_data"
    docker image rm mavi-vadi-itsm:local || true
    echo "Veri hacmi ve yerel imaj silindi."
  else
    echo "Silme iptal edildi."
  fi
fi
