// Yapay zekâ eğitmen konsolu. Eğitmen bu sayfayı salon ekranında açar: anlatım burada seslendirilir,
// akış buradan yönetilir. Katılımcı aynı sayfayı açarsa yalnız altyazıyı görür ve soru sorar.
import { createSpeaker } from './facilitator-voice.js';

const app = document.getElementById('app');
const speaker = createSpeaker();
const store = {
  get(key, fallback) { try { const v = localStorage.getItem('mv-facilitator-' + key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem('mv-facilitator-' + key, JSON.stringify(value)); } catch { /* tercih saklanamazsa oturum boyunca geçerli kalır */ } },
};
const state = { user: null, workshops: [], workshopId: null, view: null, error: '', spokenSeq: null, speaking: false, busy: false,
  speakerOn: false, autoFlow: store.get('autoFlow', false), audioUnlocked: false, voiceName: store.get('voice', '') };
speaker.setPreferred(state.voiceName);

function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}

// Türkçe yönelme eki: Defne'ye, Ece'ye, Atlas'a, Eğitmen'e.
export function dative(name) {
  const vowels = [...name.toLocaleLowerCase('tr')].filter(c => 'aeıioöuü'.includes(c));
  const last = vowels.at(-1) || 'e', back = 'aıou'.includes(last), endsVowel = 'aeıioöuü'.includes(name.toLocaleLowerCase('tr').at(-1));
  return `${name}'${endsVowel ? 'y' : ''}${back ? 'a' : 'e'}`;
}

async function api(path, method = 'GET', body) {
  const response = await fetch(path, { method, credentials: 'same-origin', headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) { const e = new Error(data.error || 'İşlem tamamlanamadı.'); e.status = response.status; throw e; }
  return data;
}
const base = () => `/api/workshops/${state.workshopId}/facilitator`;

async function refresh() {
  if (!state.workshopId) return;
  try { state.view = await api(base()); state.error = ''; }
  catch (e) { state.error = e.message; if (e.status === 401) state.user = null; }
  render(); maybeSpeak(); maybeAdvance();
}

async function act(action, extra = {}) {
  if (state.busy) return;
  state.busy = true; render();
  try { state.view = await api(base(), 'POST', { action, ...extra }); state.error = ''; if (['takeover', 'mute'].includes(action)) speaker.stop(); }
  catch (e) { state.error = e.message; }
  finally { state.busy = false; render(); maybeSpeak(); }
}

async function ask(question) {
  try { const out = await api(base() + '/ask', 'POST', { question }); state.view = out.facilitator; state.error = ''; }
  catch (e) { state.error = e.message; }
  render(); maybeSpeak();
}

function maybeSpeak() {
  const c = state.view?.current;
  // İlk yüklemede eski anlatım yeniden okunmaz; sıfırlanan akışta sayaç geri sarılır.
  if (state.spokenSeq === null) { state.spokenSeq = c?.seq || 0; return; }
  if (c && c.seq < state.spokenSeq) state.spokenSeq = 0;
  if (!c || c.seq <= state.spokenSeq) return;
  state.spokenSeq = c.seq;
  if (!state.speakerOn || !state.audioUnlocked || !speaker.available()) return;
  state.speaking = true; render();
  speaker.speak(c.text, c.mood, c.pace, { onEnd: () => { state.speaking = false; render(); maybeAdvance(); } })
    .then(() => { state.speaking = false; render(); });
}

// Otomatik akış: yapay zekâ modundayken hazır bölümleri sırayla anlatır. İnsan devralınca durur.
function maybeAdvance() {
  const v = state.view;
  if (!state.autoFlow || !state.user?.trainer || !v || v.mode !== 'ai' || v.muted || state.speaking || state.busy) return;
  if (!v.pending?.length) return;
  act('next');
}

function stage(v) {
  const c = v?.current;
  const name = v?.persona?.name || 'Defne';
  return h('div', { class: `stage ${state.speaking ? 'speaking' : ''}`, dataset: { mood: c?.mood || 'warm' } },
    h('div', { class: 'avatar', 'aria-hidden': 'true' }, name.slice(0, 1)),
    h('p', { class: 'kicker' }, c ? `${name} · ${c.title}` : v?.mode === 'human' ? 'Söz insan eğitmende' : `${name} hazır`),
    c?.question ? h('p', { class: 'question' }, `“${c.question}”`) : null,
    h('p', { class: 'caption' }, c ? c.text : v?.mode === 'human' ? 'Eğitmenimiz konuşuyor. Sorularınızı yazabilirsiniz; ona iletilir.' : (v?.nextUp ? `Sırada: ${v.nextUp.title}` : 'Simülasyon başlamak üzere.')));
}

function trainerControls(v) {
  const human = v.mode === 'human', disabled = state.busy;
  const say = h('textarea', { rows: 2, maxlength: 600, placeholder: 'Yapay zekâ sesiyle okunacak kısa eğitmen notu…', 'aria-label': 'Okunacak not' });
  const mood = h('select', { 'aria-label': 'Ses tonu' }, ...['warm', 'playful', 'urgent', 'serious', 'alert', 'calm'].map(m => h('option', { value: m }, { warm: 'Sıcak', playful: 'Oyunbaz', urgent: 'Acil', serious: 'Ciddi', alert: 'Dikkat', calm: 'Sakin' }[m])));
  return [
    h('div', { class: 'controls', role: 'toolbar', 'aria-label': 'Anlatım kontrolleri' },
      h('button', { class: 'primary', disabled: disabled || human || !v.pending?.length, onclick: () => act('next') }, v.pending?.length ? `Anlat: ${v.pending[0].title}` : 'Hazır bölüm yok'),
      h('button', { disabled: disabled || !v.current, onclick: () => act('repeat') }, 'Tekrar'),
      h('button', { disabled: disabled || !v.pending?.length, onclick: () => act('skip') }, 'Atla'),
      human ? h('button', { class: 'primary', disabled, onclick: () => act('resume') }, 'Yapay zekâya geri ver')
        : h('button', { class: 'danger', disabled, onclick: () => act('takeover') }, 'Ben devralıyorum'),
      h('button', { disabled, onclick: () => act(v.muted ? 'unmute' : 'mute') }, v.muted ? 'Sesi aç' : 'Sustur'),
      h('button', { onclick: () => speaker.stop() }, 'Konuşmayı kes')),
    h('div', { class: 'row' },
      h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: state.autoFlow, onchange: e => { state.autoFlow = e.target.checked; store.set('autoFlow', state.autoFlow); maybeAdvance(); } }), 'Otomatik akış (hazır bölümleri sırayla anlat)'),
      h('span', { class: 'meta' }, `Yanıtlayıcı: ${v.provider === 'anthropic' ? `Claude (${v.model})` : 'çevrimdışı bilgi tabanı'} · model çağrısı ${v.modelCalls}/${v.maxCalls}`)),
    h('form', { class: 'row', onsubmit: e => { e.preventDefault(); if (say.value.trim()) { act('say', { text: say.value.trim(), mood: mood.value }); say.value = ''; } } }, say, mood, h('button', { type: 'submit', disabled }, 'Seslendir')),
  ];
}

function scriptCard(v) {
  return h('section', { class: 'card' }, h('h2', {}, 'Akış betiği'),
    h('ol', { class: 'script' }, ...v.script.map(s => h('li', { dataset: { status: s.status } },
      h('span', {}, h('strong', {}, s.title), h('br'), h('span', { class: 'meta' }, `${s.kind} · ${s.status === 'ready' ? 'hazır' : s.status === 'waiting' ? 'bekliyor' : s.status === 'skipped' ? 'atlandı' : 'anlatıldı'}`)),
      s.status === 'ready' ? h('button', { disabled: state.busy || v.mode !== 'ai', onclick: () => act('next', { segmentId: s.id }) }, 'Anlat') : null))));
}

function questionsCard(v) {
  return h('section', { class: 'card' }, h('h2', {}, 'Sorular ve yanıtlar'),
    v.questions?.length ? h('ul', { class: 'log' }, ...v.questions.map(q => h('li', {}, h('span', {},
      h('strong', {}, `${q.askedBy}: `), q.question, h('br'), h('span', { class: 'meta' }, `${q.answer} · ${q.source}${q.degraded ? ' (yedek)' : ''}`),
      q.flagged ? h('span', { class: 'flag' }, ' · gizli bilgi filtresi devreye girdi') : null, q.handoff ? h('span', { class: 'flag' }, ' · eğitmene aktarıldı') : null))))
      : h('p', { class: 'notice' }, 'Henüz soru yok.'));
}

function askForm() {
  const input = h('input', { type: 'text', maxlength: 500, placeholder: 'Eğitmene sor: ör. Olay ile talep farkı ne?', 'aria-label': 'Soru' });
  return h('form', { class: 'row', onsubmit: e => { e.preventDefault(); const q = input.value.trim(); if (q) { ask(q); input.value = ''; } } }, input, h('button', { type: 'submit', class: 'primary' }, 'Sor'));
}

function audioRow() {
  const voices = speaker.voices().filter(v => /^tr/i.test(v.lang));
  return h('div', { class: 'row' },
    h('label', { class: 'toggle' }, h('input', { type: 'checkbox', checked: state.speakerOn, onchange: e => { state.speakerOn = e.target.checked; store.set('speakerOn', state.speakerOn); if (!state.speakerOn) speaker.stop(); render(); } }), 'Bu cihaz salonun sesi'),
    state.speakerOn && !state.audioUnlocked ? h('button', { class: 'primary', onclick: () => { state.audioUnlocked = true; speaker.speak('Ses hazır.', 'warm'); render(); } }, 'Sesi etkinleştir') : null,
    !speaker.available() ? h('span', { class: 'meta' }, 'Bu tarayıcı konuşma sentezini desteklemiyor; altyazı ile devam edilir.') : null,
    voices.length ? h('select', { 'aria-label': 'Ses seçimi', onchange: e => { state.voiceName = e.target.value; store.set('voice', state.voiceName); speaker.setPreferred(state.voiceName); } },
      h('option', { value: '' }, 'Otomatik (en doğal Türkçe ses)'), ...voices.map(v => h('option', { value: v.name, selected: v.name === state.voiceName }, v.name))) : state.speakerOn ? h('span', { class: 'meta' }, 'Türkçe ses bulunamadı; Edge veya Chrome önerilir.') : null);
}

function render() {
  if (!state.user) {
    app.replaceChildren(h('p', { class: 'notice' }, 'Önce atölyeye giriş yapın, sonra bu sayfayı yenileyin. ', h('a', { href: '/' }, 'Giriş sayfası')));
    return;
  }
  const v = state.view;
  const header = h('header', { class: 'top' },
    h('h1', {}, 'Mavi Vadi · Yapay Zekâ Eğitmen'),
    h('div', { class: 'row' },
      state.workshops.length > 1 ? h('select', { 'aria-label': 'Atölye', onchange: e => { state.workshopId = e.target.value; refresh(); } }, ...state.workshops.map(w => h('option', { value: w.id, selected: w.id === state.workshopId }, w.name))) : h('span', { class: 'meta' }, state.workshops[0]?.name || ''),
      v ? h('span', { class: `badge ${v.mode === 'human' ? 'human' : 'live'}` }, v.mode === 'human' ? 'İnsan eğitmen konuşuyor' : 'Yapay zekâ yönetiyor') : null));
  const parts = [header, state.error ? h('div', { class: 'error', role: 'alert' }, state.error) : null, audioRow(), v ? stage(v) : h('p', { class: 'notice' }, 'Yükleniyor…')];
  if (v && state.user.trainer && v.script) parts.push(...trainerControls(v), h('div', { class: 'grid' }, scriptCard(v), h('div', {}, h('section', { class: 'card' }, h('h2', {}, 'Soru sor'), askForm()), questionsCard(v))));
  else if (v) parts.push(h('section', { class: 'card' }, h('h2', {}, `${dative(v.persona?.name || 'Eğitmen')} sor`), askForm()));
  const focused = document.activeElement?.getAttribute('aria-label');
  const typed = focused && app.querySelector(`[aria-label="${focused}"]`)?.value;
  app.replaceChildren(...parts.filter(Boolean));
  if (focused) { const el = app.querySelector(`[aria-label="${focused}"]`); if (el) { if (typed && 'value' in el && el.tagName !== 'SELECT') el.value = typed; el.focus(); } }
}

async function boot() {
  try {
    const me = await api('/api/me');
    state.user = me.user; state.workshops = me.workshops || [];
    const wanted = new URLSearchParams(location.search).get('w');
    state.workshopId = state.workshops.find(w => w.id === wanted)?.id || state.workshops[0]?.id || null;
    state.speakerOn = store.get('speakerOn', !!me.user.trainer);
  } catch { state.user = null; }
  render();
  if (state.workshopId) { await refresh(); setInterval(() => { if (!document.hidden) refresh(); }, 2000); }
  if (speaker.available() && 'onvoiceschanged' in speechSynthesis) speechSynthesis.onvoiceschanged = () => render();
}
boot();
