const fail = (status, message) => { const error = new Error(message); error.status = status; throw error; };
export const isITSM = scenario => scenario.engine === 'itsm' || scenario.id === 'itsm-v1';
export const durationSeconds = scenario => scenario.phases.reduce((n, p) => n + p.minutes * 60, 0);
// Eğitmen ses tonları; server/facilitator.js MOODS ile aynı anahtarlar.
export const lessonMoods = ['warm', 'playful', 'urgent', 'serious', 'alert', 'calm'];
export const effects = ['none', 'queue', 'fence', 'water', 'power', 'change', 'alerts', 'request', 'supplier', 'knowledge', 'finale'];
const string = (value, name, max = 2000, empty = false) => {
  if (typeof value !== 'string' || (!empty && !value.trim()) || value.length > max) fail(400, `${name}: metni kontrol edin (en fazla ${max} karakter).`);
};
const unique = (rows, name, max) => {
  if (!Array.isArray(rows) || !rows.length || rows.length > max) fail(400, `${name}: 1–${max} kayıt olmalı.`);
  const seen = new Set();
  for (const row of rows) {
    if (!row || !/^[A-Za-z0-9_-]{1,40}$/.test(row.id) || seen.has(row.id)) fail(400, `${name}: kimlikler benzersiz harf/rakam/tire olmalı.`);
    seen.add(row.id);
  }
  return seen;
};
export function validateScenario(input) {
  if (!input || typeof input !== 'object' || !isITSM(input)) fail(400, 'Bir ITSM senaryo paketi seçin.');
  const pack = JSON.parse(JSON.stringify(input));
  string(pack.id, 'Paket kimliği', 40); string(pack.name, 'Paket adı', 120); string(pack.description, 'Açıklama');
  string(pack.version, 'Sürüm', 40);
  const roles = unique(pack.roles, 'Roller', 30), zones = unique(pack.zones, 'Bölgeler', 30);
  unique(pack.phases, 'Bölümler', 30); unique(pack.guides, 'Rehber', 50);
  const services = unique(pack.services, 'Hizmetler', 100), cis = unique(pack.cis, 'Varlıklar', 200);
  const events = unique(pack.events, 'Olaylar', 100); unique(pack.slaPolicies, 'SLA politikaları', 10);
  for (const role of pack.roles) for (const field of ['name','shortName','goal','responsibility','partners','briefing','authority','steps','output']) string(role[field] || '', `Rol ${role.id} / ${field}`, 4000, true);
  for (const guide of pack.guides) for (const field of ['title','category','content']) string(guide[field], `Rehber ${guide.id} / ${field}`, 4000);
  for (const phase of pack.phases) {
    string(phase.name, 'Bölüm adı', 120); if (!Number.isInteger(phase.minutes) || phase.minutes < 1 || phase.minutes > 480) fail(400, 'Bölüm süresi 1–480 dakika olmalı.');
    // Perde dersi (bölüm başında) ve değerlendirmesi (bölüm sonunda) isteğe bağlıdır; yapay zekâ eğitmeni bunları sesli anlatır.
    for (const key of ['lesson', 'review']) {
      const talk = phase[key];
      if (talk === undefined) continue;
      if (!talk || typeof talk !== 'object' || Array.isArray(talk)) fail(400, `${phase.id}: ${key} alanı başlık ve metin içermeli.`);
      string(talk.title, `${phase.id} / ${key} başlığı`, 120); string(talk.text, `${phase.id} / ${key} metni`, 1500);
      if (talk.mood !== undefined && !lessonMoods.includes(talk.mood)) fail(400, `${phase.id}: ${key} için desteklenen bir ses tonu seçin.`);
    }
  }
  if (durationSeconds(pack) > 86400) fail(400, 'Toplam eğitim süresi 24 saati aşamaz.');
  for (const zone of pack.zones) { string(zone.name, 'Bölge adı', 120); if (!roles.has(zone.owner)) fail(400, `${zone.id}: bölge sahibi bulunamadı.`); }
  for (const service of pack.services) {
    string(service.name, 'Hizmet adı', 120);
    if(service.requiresServices!==undefined&&(!Array.isArray(service.requiresServices)||service.requiresServices.some(id=>id===service.id||!services.has(id))))fail(400,'Hizmet ön koşulu geçersiz.');
    if (!roles.has(service.owner) || !Array.isArray(service.cis) || service.cis.some(id => !cis.has(id))) fail(400, `${service.id}: hizmet sahibi veya CI ilişkisi geçersiz.`);
  }
  for (const ci of pack.cis) {
    string(ci.name, 'Varlık adı', 120);
    if(ci.kind==='animal'){string(ci.identity,'Hayvan kimliği',80);string(ci.needs,'Kurgusal oyun ihtiyacı',2000);if(!roles.has(ci.owner)||!Array.isArray(ci.services)||ci.services.some(id=>!services.has(id))||!Array.isArray(ci.changeHistory))fail(400,`${ci.id}: canlı CI sahibi, hizmetleri veya geçmişi geçersiz.`);}

    if (!zones.has(ci.zone) || (ci.dependsOn && !cis.has(ci.dependsOn))) fail(400, `${ci.id}: bölge veya bağımlılık bulunamadı.`);
    // CI sahibi (kaydın doğruluğundan hesap veren rol) isteğe bağlıdır; tanımlıysa gerçek bir rol olmalı.
    if (ci.owner !== undefined && !roles.has(ci.owner)) fail(400, `${ci.id}: CI sahibi bir rol olmalı.`);
  }
  const priorities = new Set();
  for (const policy of pack.slaPolicies) {
    if (!/^P[1-4]$/.test(policy.priority) || priorities.has(policy.priority)) fail(400, 'Her öncelik için tek SLA politikası olmalı.');
    priorities.add(policy.priority);
    if (![policy.responseMinutes, policy.resolutionMinutes].every(n => Number.isInteger(n) && n >= 1 && n <= 1440) || policy.responseMinutes > policy.resolutionMinutes) fail(400, 'SLA hedefleri 1–1440 dakika olmalı; ilk müdahale çözüm süresini aşamaz.');
    if (policy.calendar !== '24x7' || policy.pause !== 'Yok') fail(400, 'Bu sürümde atölye SLA saati 24×7 çalışır ve duraklamaz.');
  }
  for (const event of pack.events) {
    for (const field of ['title','process','message','information','expected','debrief']) string(event[field], `${event.id} / ${field}`, field === 'title' ? 180 : 4000);
    if (!Number.isInteger(event.minute) || event.minute < 0 || event.minute >= durationSeconds(pack) / 60) fail(400, `${event.id}: dakika eğitim süresi içinde olmalı.`);
    if (!['incident','request','problem','change','knowledge','task'].includes(event.recordType) || !priorities.has(event.priority)) fail(400, `${event.id}: tür veya SLA önceliği geçersiz.`);
    if (!zones.has(event.zone) || !services.has(event.serviceId) || !cis.has(event.ciId)) fail(400, `${event.id}: hizmet, CI veya bölge ilişkisi geçersiz.`);
    if (!effects.includes(event.effect)) fail(400, `${event.id}: desteklenen bir animasyon seçin.`);
    // Canlı sahne repliği ve gün sonu hikâye satırı isteğe bağlıdır; katılımcıya açık metinlerdir.
    if (event.scene !== undefined) {
      if (!event.scene || typeof event.scene !== 'object' || Array.isArray(event.scene)) fail(400, `${event.id}: sahne karakter ve replik içermeli.`);
      string(event.scene.character, `${event.id} / sahne karakteri`, 60); string(event.scene.line, `${event.id} / sahne repliği`, 240);
      if (event.scene.emoji !== undefined) string(event.scene.emoji, `${event.id} / sahne simgesi`, 16);
    }
    if (event.storyLine !== undefined) string(event.storyLine, `${event.id} / hikâye satırı`, 240);
    if (!Array.isArray(event.prerequisites) || event.prerequisites.some(id => id === event.id || !events.has(id))) fail(400, `${event.id}: ön koşul bulunamadı veya kendisine bağlı.`);
    if (typeof event.requireBreach !== 'boolean' || typeof event.finale !== 'boolean') fail(400, `${event.id}: SLA gözlemi ve final seçeneklerini kontrol edin.`);
    if (event.requireBreach && !['incident','request'].includes(event.recordType)) fail(400, `${event.id}: aşım gözlemi yalnız olay veya talep için seçilebilir.`);
    unique(event.choices, `${event.id} sonuçları`, 10);
    for (const choice of event.choices) {
      if(choice.animalOutcome&&!['partial','delay','quiet'].includes(choice.animalOutcome))fail(400,'Hayvan hizmeti sonucu geçersiz.');
      choice.requiresResolved ??= [];
      if(!Array.isArray(choice.requiresResolved)||choice.requiresResolved.some(id=>id===event.id||!events.has(id)))fail(400, `${event.id}: sonuç için gereken tamamlanmış olay geçersiz.`);
      string(choice.label, 'Sonuç adı', 250); string(choice.result, 'Sonuç açıklaması', 4000);
      if (!Number.isInteger(choice.score) || choice.score < 0 || choice.score > 5 || typeof choice.resolve !== 'boolean') fail(400, 'Sonuç puanı 0–5 olmalı; kapatma seçimi yapılmalı.');
    }
    if (!event.choices.some(c => c.resolve)) fail(400, `${event.id}: en az bir sonuç olayı tamamlamalı.`);
  }
  if(pack.learningModel!==undefined&&pack.learningModel!==1)fail(400,'Desteklenmeyen öğrenme modeli.');
  if(pack.learningAcceptance!==undefined){if(pack.learningModel!==1||!events.has(pack.learningAcceptance.knowledgeEvent)||!events.has(pack.learningAcceptance.finalEvent)||pack.learningAcceptance.knowledgeEvent===pack.learningAcceptance.finalEvent)fail(400,'Öğrenme kabul kartı eşlemesi geçersiz.');}
  if(pack.releaseBundles!==undefined){
    if(!Array.isArray(pack.releaseBundles)||pack.releaseBundles.length>20)fail(400,'Gönderim demetleri geçersiz.');
    const grouped=new Set(),bundleIds=new Set();
    for(const bundle of pack.releaseBundles){
      string(bundle.id,'Demet kimliği',40);string(bundle.label,'Demet adı',160);
      if(bundleIds.has(bundle.id)||!Array.isArray(bundle.events)||bundle.events.length<2||bundle.events.length>10)fail(400,'Demet kimliği benzersiz ve 2–10 kart olmalı.');bundleIds.add(bundle.id);
      for(const id of bundle.events){if(!events.has(id)||grouped.has(id))fail(400,'Demet kartı bilinmiyor veya birden fazla demette.');grouped.add(id);}
      if(new Set(bundle.events.map(id=>pack.events.find(e=>e.id===id).minute)).size!==1)fail(400,'Birlikte gönderilen kartların önerilen dakikası aynı olmalı.');
    }
  }
  const visiting = new Set(), done = new Set();
  function visit(id) { if (visiting.has(id)) fail(400, 'Olay ön koşulları döngü oluşturuyor.'); if (done.has(id)) return; visiting.add(id); pack.events.find(e => e.id === id).prerequisites.forEach(visit); visiting.delete(id); done.add(id); }
  pack.events.forEach(e => visit(e.id));
  const groupOf=id=>(pack.releaseBundles||[]).find(b=>b.events.includes(id))?.id||'event:'+id;
  const groupDone=new Set(),groupActive=new Set();
  function groupVisit(group){if(groupActive.has(group))fail(400,'Gönderim demetleri dış ön koşulları kilitliyor.');if(groupDone.has(group))return;groupActive.add(group);for(const ev of pack.events.filter(e=>groupOf(e.id)===group))for(const pre of ev.prerequisites)if(groupOf(pre)!==group)groupVisit(groupOf(pre));groupActive.delete(group);groupDone.add(group);}
  pack.events.forEach(e=>groupVisit(groupOf(e.id)));
  // At least one closing choice per event must be reachable. A release-only
  // dependency is not a closure dependency (a problem can precede its change).
  const closable = new Set();
  let progress = true;
  while (progress) {
    progress = false;
    for (const event of pack.events) if (!closable.has(event.id) && event.choices.some(c => c.resolve && c.requiresResolved.every(id => closable.has(id)))) { closable.add(event.id); progress = true; }
  }
  if (closable.size !== pack.events.length) fail(400, 'Tamamlanma koşulları çözülemeyen bir döngü oluşturuyor. En az bir bağımsız kapanış yolu bırakın.');
  pack.engine = 'itsm';
  return pack;
}

export async function workshopScenario(store, fallback, wid) {
  if (!isITSM(fallback)) return { pack: fallback, revision: 0 };
  await store.run('INSERT OR IGNORE INTO workshop_scenarios(workshop_id,revision,definition,updated_at) VALUES(?,1,?,?)', wid, JSON.stringify(fallback), Date.now());
  const row = await store.one('SELECT * FROM workshop_scenarios WHERE workshop_id=?', wid);
  return { pack: JSON.parse(row.definition), revision: row.revision };
}

export async function saveWorkshopScenario(store, fallback, wid, input) {
  const current = await workshopScenario(store, fallback, wid);
  if (input.revision !== current.revision) fail(409, 'Senaryo başka bir oturumda değişti. Yenileyip değişikliğinizi tekrar uygulayın.');
  const pack = validateScenario(input.pack);
  if (pack.id !== current.pack.id) fail(400, 'Atölyenin paket kimliği değiştirilemez.');
  const runs = await store.all('SELECT event_id FROM event_runs WHERE workshop_id=?', wid);
  for (const run of runs) {
    if (JSON.stringify(pack.events.find(e => e.id === run.event_id)) !== JSON.stringify(current.pack.events.find(e => e.id === run.event_id))) fail(409, `${run.event_id} ekibe gönderildi. Geçmişi korumak için bu olay değiştirilemez veya silinemez.`);
  }
  if(runs.length&&(pack.learningModel!==current.pack.learningModel||JSON.stringify(pack.learningAcceptance)!==JSON.stringify(current.pack.learningAcceptance)||JSON.stringify(pack.releaseBundles||[])!==JSON.stringify(current.pack.releaseBundles||[])))fail(409,'Başlamış oturumda öğrenme modeli veya gönderim demeti değiştirilemez. Yeni atölye açın.');
  const memberships = await store.all('SELECT role_id FROM memberships WHERE workshop_id=?', wid);
  if (memberships.some(m => !pack.roles.some(r => r.id === m.role_id))) fail(409, 'Katılımcı atanmış rol kaldırılamaz.');
  const workshop = await store.one('SELECT * FROM workshops WHERE id=?', wid);
  if ((workshop.status !== 'ready' || runs.length) && JSON.stringify(pack.phases) !== JSON.stringify(current.pack.phases)) fail(409, 'Başlamış oturumun bölüm süreleri değiştirilemez.');
  const result = await store.run('UPDATE workshop_scenarios SET revision=revision+1,definition=?,updated_at=? WHERE workshop_id=? AND revision=? AND (SELECT COUNT(*) FROM event_runs WHERE workshop_id=?)=?', JSON.stringify(pack), Date.now(), wid, input.revision, wid, runs.length);
  if (Number(result.changes ?? result.meta?.changes) !== 1) fail(409, 'Oturum bu sırada değişti. Senaryoyu yenileyin.');
  return { pack, revision: current.revision + 1 };
}
