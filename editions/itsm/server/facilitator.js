// Yapay zekâ eğitmeni: akış betiği, güvenli bağlam, gizli bilgi denetimi ve insan devralma kontrolleri.
// Simülasyon motoru tek durum kaynağıdır. Eğitmen motor durumunu okur; kayıt açmaz, onay vermez, puan değiştirmez.
import { currentPhase } from './domain.js';
import { typeOwners } from './itsm-authority.js';
import { createBrain, personaName } from './facilitator-brain.js';
import { SECRET_REPLY, HANDOFF_REPLY } from './facilitator-knowledge.js';

const fail = (status, message) => { const e = new Error(message); e.status = status; throw e; };
const MAX_LOG = 40;
const ASK_INTERVAL_MS = 4000;

// Konuşma yönergesi sağlayıcıdan bağımsızdır: tarayıcı sesi, talimat alan TTS servisleri veya insan eğitmen aynı alanları kullanır.
export const MOODS = {
  warm: { label: 'sıcak', direction: 'Sıcak, gülümseyen, davetkâr bir ses; orta tempo, cümle sonlarında kısa nefes.' },
  playful: { label: 'oyunbaz', direction: 'Göz kırpan, esprili bir anlatım; şakadan önce kısa bir duraklama.' },
  urgent: { label: 'acil', direction: 'Kontrollü ama hızlı ve net; panik yok, ilk cümle vurgulu, komutlar kısa.' },
  serious: { label: 'ciddi', direction: 'Sakin, ağırbaşlı ve güven veren; önemli sözcüklerde hafif vurgu.' },
  alert: { label: 'dikkat', direction: 'Dikkat çeken enerjik bir giriş, ardından açık ve düzenli bilgi.' },
  calm: { label: 'sakin', direction: 'Yavaş, yumuşak ve toparlayıcı; düşündüren sorulardan sonra uzun duraklama.' },
};
export function voiceDirection(mood) { return (MOODS[mood] || MOODS.warm).direction; }

const owners = type => (typeOwners[type] || []);
const roleNames = (scenario, ids) => ids.map(id => scenario.roles.find(r => r.id === id)?.shortName).filter(Boolean);
const joinTr = list => list.length < 2 ? (list[0] || '') : `${list.slice(0, -1).join(', ')} ve ${list.at(-1)}`;
const guide = (scenario, id) => scenario.guides?.find(g => g.id === id)?.content || '';

function eventMood(event) {
  if (event.priority === 'P1' || /büyük olay/i.test(event.process || '')) return 'urgent';
  if (event.recordType === 'change') return 'serious';
  if (event.recordType === 'request') return 'warm';
  if (event.recordType === 'problem') return 'serious';
  return 'alert';
}
const recordTypeName = { incident: 'olay', request: 'hizmet talebi', problem: 'problem', change: 'değişiklik', knowledge: 'bilgi', task: 'görev' };

// Katılımcının gördüğü olay metninden anons üretir. message alanı readITSM katılımcı görünümünden gelir.
export function announceEvent(scenario, event) {
  const mood = eventMood(event);
  const lead = mood === 'urgent' ? 'Herkes bir saniye dinlesin!' : mood === 'warm' ? 'Ziyaretçi merkezinden yeni bir istek var.' : 'Parkta yeni bir gelişme var.';
  const who = joinTr(roleNames(scenario, owners(event.recordType)));
  const kind = recordTypeName[event.recordType] || 'kayıt';
  const close = mood === 'urgent'
    ? 'Bu bir büyük olay adayı. Önce bir lider belirleyin, sonra iletişim ritmini kurun.'
    : `Bu bir ${kind} kaydı.${who ? ` Kayıt ${who} rolleri için görünür; ama bilgi herkesin işine yarar.` : ''}`;
  return { text: `${lead} ${event.title}. ${event.message} ${close}`, mood, pace: mood === 'urgent' ? 'fast' : 'normal' };
}

// Akış betiği; senaryo paketinden deterministik üretilir. Gizli alan içermez.
// outcomes: { eventId: kabul edilen sonuç metni } — kart kapandıktan sonra sonuç ve tartışma sorusu anlatılır.
export function buildRunOfShow(scenario, persona = {}, events = scenario.events, outcomes = {}) {
  const name = personaName(persona);
  const phases = scenario.phases || [];
  const segments = [
    { id: 'S-WELCOME', kind: 'intro', title: 'Karşılama', when: { type: 'always' }, mood: 'warm',
      text: `Merhaba ve Mavi Vadi'ye hoş geldiniz! Ben ${name}, bugünkü simülasyonda size eşlik edecek yapay zekâ eğitmeninizim. Yanımda bir de insan eğitmenimiz var; ben şaşırırsam o kurtaracak, siz şaşırırsanız ikimiz birden.` },
    { id: 'S-STORY', kind: 'intro', title: 'Hikâye', when: { type: 'always' }, mood: 'playful',
      text: `Bugün bir hayvanat bahçesini işletiyoruz. ${scenario.description || ''} Burada hayvanlar, pompalar, kameralar ve çitler bizim konfigürasyon öğelerimiz; ziyaretçilere verdiğimiz söz ise hizmetimiz.`.replace(/\s+/g, ' ') },
    { id: 'S-PURPOSE', kind: 'intro', title: 'Amaç', when: { type: 'always' }, mood: 'warm', text: guide(scenario, 'G1') },
    { id: 'S-ROUTES', kind: 'intro', title: 'Doğru kayıt yolu', when: { type: 'always' }, mood: 'serious', text: `Bir altın kural: ${guide(scenario, 'G3')}` },
    { id: 'S-ROLES', kind: 'intro', title: 'Roller', when: { type: 'always' }, mood: 'warm',
      text: `${scenario.roles.length} rolümüz var: ${joinTr(scenario.roles.map(r => r.shortName))}. Hiçbir rol tek başına kazanamaz; bilgi rollere dağıtıldı, çözüm ise ancak birlikte çıkıyor.` },
    { id: 'S-SAFETY', kind: 'intro', title: 'Güvenli alan', when: { type: 'always' }, mood: 'calm', text: guide(scenario, 'G4') },
    { id: 'S-FIRST', kind: 'intro', title: 'İlk görev', when: { type: 'always' }, mood: 'warm',
      text: 'İlk göreviniz şu: rol kartınızı açın, hedefinizi ve kimden bilgi alacağınızı okuyun. Takıldığınız an bana sorun; kararı siz verirsiniz, ben yol gösteririm.' },
  ];
  // Perde ritmi: ders → oyna → değerlendir. Bir bölümün değerlendirmesi sonraki bölüm başladığında (son bölümde kapanışta),
  // yeni bölümün anonsundan ve dersinden önce okunur.
  const talk = (phase, key, kind, when, fallbackMood) => phase[key] && segments.push({ id: `S-${key.toUpperCase()}-${phase.id}`, kind, title: phase[key].title, when, mood: phase[key].mood || fallbackMood, text: phase[key].text });
  phases.forEach((phase, index) => {
    if (index === 0) { talk(phase, 'lesson', 'lesson', { type: 'always' }, 'warm'); return; }
    const when = { type: 'phase', phase: phase.id };
    talk(phases[index - 1], 'review', 'review', when, 'calm');
    segments.push({ id: `S-PHASE-${phase.id}`, kind: 'phase', title: phase.name, when, mood: 'alert',
      text: `Yeni bölüm: ${phase.name}. ${phase.description || ''}`.trim() });
    talk(phase, 'lesson', 'lesson', when, 'serious');
  });
  for (const event of events) {
    const spoken = announceEvent(scenario, event);
    segments.push({ id: `S-EVENT-${event.id}`, kind: 'event', title: event.title, when: { type: 'event', event: event.id }, mood: spoken.mood, pace: spoken.pace, text: spoken.text });
    if (outcomes[event.id] !== undefined) {
      const result = String(outcomes[event.id] || '').trim();
      segments.push({ id: `S-RESULT-${event.id}`, kind: 'result', title: `${event.title} · sonuç`, when: { type: 'resolved', event: event.id }, mood: 'calm',
        text: `${event.title} kaydı kapandı. ${result ? `Parktan haber: ${result} ` : ''}${event.debrief ? `Bir dakika birlikte düşünelim: ${event.debrief}` : 'Kararınızı kısaca birbirinize anlatın.'}`.replace(/\s+/g, ' ').trim() });
    }
  }
  if (phases.length) talk(phases.at(-1), 'review', 'review', { type: 'closing' }, 'calm');
  segments.push({ id: 'S-CLOSING', kind: 'closing', title: 'Kapanış', when: { type: 'closing' }, mood: 'calm',
    text: 'Ve park kapılarını kapatıyoruz. Şimdi gün sonu hikâyemize bakalım: hangi karar hizmeti gerçekten kurtardı, hangisi sadece ekranı yeşile boyadı? Pazartesi işinizde deneyeceğiniz tek bir şeyi düşünün.' });
  return segments.map((s, order) => ({ pace: 'normal', ...s, order }));
}

function satisfied(segment, ctx) {
  const w = segment.when;
  if (w.type === 'always') return true;
  if (w.type === 'phase') return ctx.reachedPhases.includes(w.phase);
  if (w.type === 'event') return ctx.releasedEvents.includes(w.event);
  if (w.type === 'resolved') return (ctx.resolvedEvents || []).includes(w.event);
  if (w.type === 'closing') return ctx.closing;
  return false;
}

// Dil modeline ve çevrimdışı yanıtlayıcıya giden bağlam: yalnız katılımcıya açık alanlar.
export function publicContext({ scenario, workshop, seconds, durationSeconds, itsm }) {
  const phase = currentPhase(scenario.phases, seconds);
  const events = (itsm?.events || []).map(e => {
    const record = itsm.records?.find(r => r.event_id === e.id);
    return { id: e.id, title: e.title, process: e.process, priority: e.priority, message: e.message,
      record: record ? { status: record.status, resolved: !!record.resolved_at, slaBreached: !!record.sla?.breached } : null,
      ...(record?.resolved_at && e.debrief ? { debrief: e.debrief } : {}) };
  });
  return {
    workshop: { name: workshop.name, status: workshop.status },
    clock: { elapsedMinutes: Math.floor(seconds / 60), durationMinutes: Math.round(durationSeconds / 60) },
    phase: phase ? { id: phase.id, name: phase.name, description: phase.description || '', ...(phase.lesson ? { lesson: { title: phase.lesson.title, text: phase.lesson.text } } : {}) } : null,
    guides: (scenario.guides || []).map(g => ({ id: g.id, title: g.title, content: g.content })),
    roles: scenario.roles.map(r => ({ id: r.id, name: r.name, shortName: r.shortName, goal: r.goal, partners: r.partners })),
    releasedEvents: events,
    metrics: itsm?.metrics ? { released: itsm.metrics.released, open: itsm.metrics.open, breached: itsm.metrics.breached, resolved: itsm.metrics.resolved } : null,
  };
}

// Katılımcıya açılmaması gereken metin parçaları: rol zarfları, uzman bilgisi, beklenen çözüm, seçenek sonuçları, henüz yayınlanmamış olaylar.
export function secretFragments(scenario, releasedIds = [], publicMessages = {}) {
  const out = [];
  for (const role of scenario.roles) for (const key of ['briefing', 'authority', 'steps', 'output']) if (role[key]) out.push(role[key]);
  for (const event of scenario.events) {
    for (const key of ['information', 'expected']) if (event[key]) out.push(event[key]);
    for (const choice of event.choices || []) { if (choice.result) out.push(choice.result); }
    // Yayınlanmamış olay metni ve katılımcıya özet gösterilen olayların eğitmen metni gizlidir.
    if (!releasedIds.includes(event.id) || (publicMessages[event.id] && publicMessages[event.id] !== event.message)) out.push(event.message);
  }
  return out.filter(t => typeof t === 'string' && t.trim());
}

const words = text => String(text).toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
// Ardışık beş sözcük aynen tekrar ediliyorsa sızıntı kabul edilir. Kısa genel ifadeler yanlış alarm üretmesin diye eşik beştir.
export function leaks(answer, fragments, size = 5) {
  const a = words(answer);
  if (a.length < size) return false;
  const shingles = new Set();
  for (let i = 0; i + size <= a.length; i++) shingles.add(a.slice(i, i + size).join(' '));
  for (const fragment of fragments) {
    const f = words(fragment);
    for (let i = 0; i + size <= f.length; i++) if (shingles.has(f.slice(i, i + size).join(' '))) return true;
  }
  return false;
}

// Kabul edilmiş kartlar ve sonuç metni: katılımcı görünümündeki eğitmen kararından okunur (zaten herkese açıktır).
function resolvedOf(ctx) { return (ctx.itsm?.records || []).filter(r => r.resolved_at).map(r => r.event_id); }
function outcomesOf(ctx) {
  const out = {};
  for (const id of resolvedOf(ctx)) {
    const decision = (ctx.itsm?.decisions || []).find(d => d.event_id === id && d.kind === 'evaluate');
    out[id] = decision?.note?.includes('\nSonuç: ') ? decision.note.split('\nSonuç: ').at(-1) : '';
  }
  return out;
}

const freshState = () => ({ mode: 'ai', muted: false, seq: 0, delivered: [], skipped: [], current: null, log: [], questions: [], modelCalls: 0 });

export async function loadFacilitator(store, wid) {
  let row = await store.one('SELECT * FROM facilitator_state WHERE workshop_id=?', wid);
  if (!row) {
    await store.run('INSERT OR IGNORE INTO facilitator_state(workshop_id,revision,state) VALUES(?,0,?)', wid, JSON.stringify(freshState()));
    row = await store.one('SELECT * FROM facilitator_state WHERE workshop_id=?', wid);
  }
  return { revision: row.revision, state: { ...freshState(), ...JSON.parse(row.state) } };
}

async function saveFacilitator(store, wid, revision, state) {
  state.log = state.log.slice(-MAX_LOG);
  state.questions = state.questions.slice(-MAX_LOG);
  const result = await store.run('UPDATE facilitator_state SET state=?,revision=revision+1 WHERE workshop_id=? AND revision=?', JSON.stringify(state), wid, revision);
  const changed = result?.changes ?? result?.meta?.changes;
  if (changed === 0) fail(409, 'Eğitmen durumu başka bir işlemle değişti. Ekran yenilendi; tekrar dene.');
}

function utter(state, segment, extra = {}) {
  state.seq += 1;
  state.current = { seq: state.seq, segmentId: segment.id, kind: segment.kind, title: segment.title, text: segment.text, mood: segment.mood || 'warm', pace: segment.pace || 'normal', direction: voiceDirection(segment.mood), at: Date.now(), ...extra };
  state.log.push({ seq: state.seq, segmentId: segment.id, kind: segment.kind, text: segment.text, at: state.current.at, by: extra.by || 'ai' });
}

export function createFacilitator(options = {}) {
  const persona = options.persona || {};
  const brain = options.brain || createBrain(options);
  const maxCalls = Number(options.maxCalls) > 0 ? Number(options.maxCalls) : 150;
  const lastAsk = new Map();

  // ctx: {scenario, workshop, seconds, releasedIds, publicMessages, itsm, publicContext, speakAnswers}
  function progress(ctx) {
    const reachedPhases = []; let end = 0;
    for (const phase of ctx.scenario.phases) { reachedPhases.push(phase.id); end += phase.minutes * 60; if (ctx.seconds < end) break; }
    return { reachedPhases, releasedEvents: ctx.releasedIds, resolvedEvents: resolvedOf(ctx), closing: ctx.workshop.status === 'completed' || !!ctx.itsm?.finale };
  }
  // Anons metni katılımcının gördüğü olay mesajından üretilir (ör. E06'da eğitmen ipucu yerine ortak özet).
  const scriptFor = ctx => buildRunOfShow(ctx.scenario, persona, ctx.scenario.events.map(e => ({ ...e, message: ctx.publicMessages?.[e.id] ?? e.message })), outcomesOf(ctx));
  function pendingOf(state, script, ctx) {
    const p = progress(ctx);
    return script.filter(s => !state.delivered.includes(s.id) && !state.skipped.includes(s.id) && satisfied(s, p));
  }

  function view(loaded, ctx, isTrainer) {
    const { state, revision } = loaded;
    const script = scriptFor(ctx), pending = pendingOf(state, script, ctx), p = progress(ctx);
    const base = { mode: state.mode, muted: state.muted, current: state.muted ? null : state.current, persona: { name: personaName(persona) }, provider: brain.provider };
    if (!isTrainer) return { ...base, nextUp: state.mode === 'ai' && pending[0] ? { title: pending[0].title } : null };
    return { ...base, revision, model: brain.model, modelCalls: state.modelCalls, maxCalls,
      pending: pending.map(s => ({ id: s.id, title: s.title, kind: s.kind, mood: s.mood })),
      script: script.map(s => ({ id: s.id, title: s.title, kind: s.kind, mood: s.mood, text: s.text, status: state.delivered.includes(s.id) ? 'delivered' : state.skipped.includes(s.id) ? 'skipped' : satisfied(s, p) ? 'ready' : 'waiting' })),
      log: state.log.slice(-12).reverse(), questions: state.questions.slice(-12).reverse() };
  }

  async function act({ store, wid, input, ctx, user }) {
    const loaded = await loadFacilitator(store, wid), { state } = loaded;
    if (Number.isInteger(input.revision) && input.revision !== loaded.revision) fail(409, 'Eğitmen ekranı güncel değil. Yenilendi; tekrar dene.');
    const pending = pendingOf(state, scriptFor(ctx), ctx);
    const pick = () => input.segmentId ? pending.find(s => s.id === input.segmentId) : pending[0];
    switch (input.action) {
      case 'next': {
        if (state.mode !== 'ai') fail(409, 'Anlatım insan eğitmende. Önce yapay zekâya geri ver.');
        const segment = pick();
        if (!segment) fail(409, 'Şu an anlatılacak hazır bölüm yok. Olay yayınlandığında veya bölüm değiştiğinde yenisi gelir.');
        state.delivered.push(segment.id); utter(state, segment); break;
      }
      case 'repeat': {
        const c = state.current;
        if (!c) fail(409, 'Tekrarlanacak anlatım yok.');
        utter(state, { id: c.segmentId, kind: c.kind, title: c.title, text: c.text, mood: c.mood, pace: c.pace }, { repeat: true });
        break;
      }
      case 'skip': {
        const segment = pick();
        if (!segment) fail(409, 'Atlanacak hazır bölüm yok.');
        state.skipped.push(segment.id); break;
      }
      case 'takeover': state.mode = 'human'; state.current = null; break;
      case 'resume': state.mode = 'ai'; break;
      case 'mute': state.muted = true; break;
      case 'unmute': state.muted = false; break;
      case 'say': {
        const text = typeof input.text === 'string' ? input.text.trim() : '';
        if (!text || text.length > 600) fail(400, 'Okunacak metin 1–600 karakter olmalı.');
        utter(state, { id: 'S-HUMAN', kind: 'human', title: 'Eğitmen notu', text, mood: MOODS[input.mood] ? input.mood : 'warm' }, { by: user.name });
        break;
      }
      case 'reset': Object.assign(state, freshState()); break;
      default: fail(400, 'Eğitmen işlemi bulunamadı.');
    }
    await saveFacilitator(store, wid, loaded.revision, state);
  }

  async function ask({ store, wid, question, ctx, user, role }) {
    if (typeof question !== 'string' || !question.trim() || question.length > 500) fail(400, 'Soru 1–500 karakter olmalı.');
    const key = `${wid}:${user.id}`, now = Date.now();
    if (!user.trainer && lastAsk.get(key) > now - ASK_INTERVAL_MS) fail(429, 'Bir soruyu yanıtlıyorum; birkaç saniye sonra tekrar sor.');
    lastAsk.set(key, now);
    if (lastAsk.size > 2000) for (const [k, v] of lastAsk) if (v < now - ASK_INTERVAL_MS) lastAsk.delete(k);
    const loaded = await loadFacilitator(store, wid), { state } = loaded;
    const askedBy = role ? ctx.scenario.roles.find(r => r.id === role)?.shortName || role : user.trainer ? 'Eğitmen' : 'Katılımcı';
    let answer;
    if (state.mode === 'human') answer = { text: HANDOFF_REPLY, kind: 'human_mode', handoff: true, source: 'rule' };
    else {
      const useModel = brain.provider !== 'offline' && state.modelCalls < maxCalls;
      const responder = useModel ? brain : createBrain({ provider: 'offline', persona });
      const history = state.questions.filter(q => q.uid === user.id && now - q.at < 20 * 60 * 1000 && !q.flagged).slice(-2).map(q => ({ q: q.question, a: q.answer }));
      answer = await responder.answer({ question: question.trim(), context: ctx.publicContext, history });
      if (useModel && answer.source === 'model') state.modelCalls += 1;
      if (brain.provider !== 'offline' && answer.source !== 'model') answer.degraded = true;
    }
    let flagged = null;
    if (leaks(answer.text, secretFragments(ctx.scenario, ctx.releasedIds, ctx.publicMessages))) { flagged = 'secret'; answer = { ...answer, text: SECRET_REPLY, kind: 'secret_filtered' }; }
    const entry = { at: now, uid: user.id, askedBy, question: question.trim(), answer: answer.text, source: answer.source, kind: answer.kind, handoff: !!answer.handoff, flagged, degraded: !!answer.degraded };
    state.questions.push(entry);
    // Yanıt varsayılan olarak salondaki ortak sese gider; bağlam bunu kapatabilir.
    const spoken = state.mode === 'ai' && ctx.speakAnswers !== false;
    if (spoken) utter(state, { id: 'S-ANSWER', kind: 'answer', title: `${askedBy} sordu`, text: answer.text, mood: 'warm' }, { question: entry.question, askedBy });
    await saveFacilitator(store, wid, loaded.revision, state);
    return { answer: answer.text, handoff: entry.handoff, flagged, source: entry.source, degraded: entry.degraded, spoken };
  }

  return { view, act, ask, brain };
}
