import { isITSM, validateScenario } from './scenario-config.js';
import { readFileSync } from "node:fs";

export function loadScenario(
  path = new URL("../content/itsm-v1.json", import.meta.url),
) {
  const data = JSON.parse(readFileSync(path, "utf8"));
  for (const key of [
    "id",
    "version",
    "name",
    "roles",
    "zones",
    "phases",
    "guides",
  ]) {
    if (!data[key]) throw new Error(`Scenario is missing ${key}`);
  }
  for (const collection of ["roles", "zones", "phases", "guides"]) {
    const ids = data[collection].map((item) => item.id);
    if (new Set(ids).size !== ids.length)
      throw new Error(`Duplicate ${collection} id`);
  }
  if (!isITSM(data) && data.phases.reduce((sum, phase) => sum + phase.minutes, 0) !== 240)
    throw new Error("Session duration must total 240 minutes");
  for (const zone of data.zones)
    if (!data.roles.some((role) => role.id === zone.owner))
      throw new Error(`Invalid owner: ${zone.id}`);
  return isITSM(data) ? validateScenario(data) : data;
}

export { publicRole, elapsedSeconds, currentPhase } from './domain.js';

// Yerel sunucuda paket seçimi (SCENARIO_PACK). Yalnız content/ altındaki bilinen ITSM paketleri yüklenir.
export const scenarioPacks = { "itsm-v1": "itsm-v1.json", "itsm-v2": "itsm-v2.json" };
export function loadPack(id = "itsm-v1") {
  const file = scenarioPacks[id];
  if (!file) throw new Error(`Bilinmeyen senaryo paketi: ${id}. Seçenekler: ${Object.keys(scenarioPacks).join(", ")}`);
  return loadScenario(new URL(`../content/${file}`, import.meta.url));
}
