// CMDB etki analizi: bir CI'dan başlayıp ona bağımlı CI'ları, etkilenen hizmetleri ve sahiplerini bulur.
// Yalnız pakette kayıtlı ilişkileri izler (ci.dependsOn, service.cis, service.requiresServices); ilişki uydurmaz.
// Saf modüldür: hem sunucu testleri hem tarayıcıdaki CMDB etki haritası aynı sonucu kullanır.
export function impactOf(pack, ciId) {
  const cis = pack?.cis || [], services = pack?.services || [];
  if (!cis.some(c => c.id === ciId)) return null;
  const affected = new Set([ciId]);
  for (let grew = true; grew;) {
    grew = false;
    for (const ci of cis) if (!affected.has(ci.id) && ci.dependsOn && affected.has(ci.dependsOn)) { affected.add(ci.id); grew = true; }
  }
  const hit = new Set(services.filter(s => (s.cis || []).some(id => affected.has(id))).map(s => s.id));
  for (let grew = true; grew;) {
    grew = false;
    for (const s of services) if (!hit.has(s.id) && (s.requiresServices || []).some(id => hit.has(id))) { hit.add(s.id); grew = true; }
  }
  const affectedCis = cis.filter(c => affected.has(c.id) && c.id !== ciId);
  const affectedServices = services.filter(s => hit.has(s.id));
  const ciOwners = [...new Set(cis.filter(c => affected.has(c.id)).map(c => c.owner).filter(Boolean))];
  return {
    ci: cis.find(c => c.id === ciId),
    cis: affectedCis.map(c => c.id),
    services: affectedServices.map(s => s.id),
    ciOwners,
    serviceOwners: [...new Set(affectedServices.map(s => s.owner).filter(Boolean))],
    unowned: cis.filter(c => affected.has(c.id) && !c.owner).map(c => c.id),
  };
}
