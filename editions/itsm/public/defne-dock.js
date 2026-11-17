// Defne paneli: yapay zekâ eğitmeni ana uygulamada.
// Katılımcı o an anlatılanı, perdenin dersini ve kendi sorularının yanıtlarını burada görür.
// Eğitmen sıradaki bölümü anlattırabilir, devralabilir ve konsolu açabilir.
// Panel #app dışında yaşar; ana ekran yeniden çizildiğinde yazılan soru kaybolmaz.
import { escape as e } from './ui.js';

const POLL_MS = 5000;
const PREVIEW_MS = 12000;
const MAX_HISTORY = 6;

export function mountDefne({ getState, api, toast = () => {} }) {
  const root = document.createElement('aside');
  root.id = 'defne-dock';
  root.className = 'defne-dock';
  root.setAttribute('aria-label', 'Yapay zekâ eğitmen');
  root.hidden = true;
  document.body.append(root);

  let open = false, view = null, workshopId = null, lastSeenSeq = 0, previewTimer = null, busy = false;
  const history = [];
  try { open = sessionStorage.getItem('defne-open') === '1'; } catch { /* özel pencere */ }

  root.innerHTML = `
    <div class="defne-preview" hidden aria-live="polite"></div>
    <button class="defne-fab" type="button" aria-expanded="false" aria-controls="defne-panel">
      <span class="defne-avatar" aria-hidden="true">D</span><span class="defne-fab-label">Defne</span><span class="defne-dot" aria-hidden="true"></span>
    </button>
    <section class="defne-panel" id="defne-panel" hidden>
      <header class="defne-head">
        <span class="defne-avatar" aria-hidden="true">D</span>
        <div><b class="defne-name">Defne</b><small class="defne-mode"></small></div>
        <button class="defne-close" type="button" aria-label="Paneli kapat">×</button>
      </header>
      <div class="defne-body">
        <article class="defne-now" aria-live="polite"></article>
        <div class="defne-lesson"></div>
        <form class="defne-ask">
          <label for="defne-question">Defne'ye sor</label>
          <div class="defne-ask-row">
            <input id="defne-question" name="question" maxlength="500" autocomplete="off" placeholder="Ör. Olay ile talep arasındaki fark ne?" />
            <button class="btn primary" type="submit">Sor</button>
          </div>
          <small class="defne-ask-hint">Kararı siz verirsiniz; Defne yol gösterir ama doğru seçeneği söylemez.</small>
        </form>
        <ol class="defne-history"></ol>
        <div class="defne-trainer" hidden></div>
      </div>
    </section>`;

  const $ = sel => root.querySelector(sel);
  const fab = $('.defne-fab'), panel = $('.defne-panel'), preview = $('.defne-preview');

  function setOpen(value) {
    open = value;
    try { sessionStorage.setItem('defne-open', value ? '1' : '0'); } catch { /* yok say */ }
    panel.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    root.classList.toggle('is-open', open);
    if (open) { preview.hidden = true; lastSeenSeq = view?.current?.seq || lastSeenSeq; root.classList.remove('has-news'); }
  }

  function phaseLesson() {
    const s = getState();
    const phase = s?.scenario?.phases?.find(p => p.id === s?.phase?.id);
    return phase?.lesson ? { phase, lesson: phase.lesson } : null;
  }

  function renderNow() {
    const name = e(view?.persona?.name || 'Defne');
    root.querySelectorAll('.defne-name').forEach(el => { el.textContent = view?.persona?.name || 'Defne'; });
    root.querySelectorAll('.defne-avatar').forEach(el => { el.textContent = (view?.persona?.name || 'D').slice(0, 1); });
    $('.defne-mode').textContent = !view ? 'Bağlanıyor…' : view.mode === 'human' ? 'İnsan eğitmen konuşuyor' : view.muted ? 'Sessizde' : 'Yapay zekâ eğitmen';
    const c = view?.current;
    $('.defne-now').innerHTML = c
      ? `<span class="eyebrow">ŞU AN · ${e(c.title || '')}</span><p>${e(c.text || '')}</p>`
      : `<span class="eyebrow">${name} HAZIR</span><p>${view?.nextUp ? `Sırada: ${e(view.nextUp.title)}` : 'Yeni bir kart veya perde geldiğinde burada anlatacağım. Bu arada sorunuz varsa sorun.'}</p>`;
    const l = phaseLesson();
    $('.defne-lesson').innerHTML = l
      ? `<details><summary>Bu perdenin dersi · ${e(l.lesson.title)}</summary><p>${e(l.lesson.text)}</p></details>`
      : '';
    const s = getState();
    const trainer = !!s?.user?.trainer;
    const box = $('.defne-trainer');
    box.hidden = !trainer;
    if (trainer && view) {
      box.innerHTML = `<span class="eyebrow">EĞİTMEN KONTROLÜ</span><div class="actions">
        ${view.mode === 'human'
          ? '<button class="btn secondary" type="button" data-defne="resume">Yapay zekâya geri ver</button>'
          : `<button class="btn primary" type="button" data-defne="next" ${view.pending?.length ? '' : 'disabled'}>${view.pending?.length ? `Anlat: ${e(view.pending[0].title)}` : 'Hazır bölüm yok'}</button><button class="btn secondary" type="button" data-defne="takeover">Ben devralıyorum</button>`}
        <a class="btn quiet" href="/facilitator.html?w=${encodeURIComponent(workshopId)}" target="_blank" rel="noopener">Konsol ↗</a></div>`;
    }
  }

  function renderHistory() {
    $('.defne-history').innerHTML = history.map(h => `<li><p class="defne-q">${e(h.q)}</p><p class="defne-a ${h.flag ? 'is-flagged' : ''}">${e(h.a)}</p></li>`).join('');
  }

  function showPreview(c) {
    if (open || !c?.text) return;
    // Kart kapanış anlatımında önizleme doğrudan tartışma sorusunu gösterir; uzun sonuç metni panelde okunur.
    const marker = 'Bir dakika birlikte düşünelim:';
    const text = c.kind === 'result' && c.text.includes(marker) ? `${c.title}. ${c.text.split(marker).at(-1).trim()}` : c.text;
    preview.innerHTML = `<b>${e(view?.persona?.name || 'Defne')}:</b> ${e(text.length > 220 ? `${text.slice(0, 217)}…` : text)}`;
    preview.hidden = false;
    root.classList.add('has-news');
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => { preview.hidden = true; }, PREVIEW_MS);
  }

  async function poll() {
    const s = getState();
    const wid = s?.workshop?.id;
    root.hidden = !wid;
    if (!wid) return;
    if (wid !== workshopId) { workshopId = wid; view = null; history.length = 0; renderHistory(); lastSeenSeq = 0; }
    try {
      const next = await api(`/api/workshops/${wid}/facilitator`);
      if (wid !== workshopId) return;
      const seq = next?.current?.seq || 0;
      const fresh = view && seq && seq !== (view.current?.seq || 0) && !next.muted;
      view = next;
      renderNow();
      if (fresh) showPreview(next.current); else if (!lastSeenSeq) lastSeenSeq = seq;
    } catch { /* bağlantı geri gelince yenilenir */ }
  }

  fab.addEventListener('click', () => setOpen(!open));
  $('.defne-close').addEventListener('click', () => { setOpen(false); fab.focus(); });
  preview.addEventListener('click', () => setOpen(true));
  root.addEventListener('keydown', ev => { if (ev.key === 'Escape' && open) { setOpen(false); fab.focus(); } });

  $('.defne-ask').addEventListener('submit', async ev => {
    ev.preventDefault();
    const input = $('#defne-question');
    const question = input.value.trim();
    if (!question || busy || !workshopId) return;
    busy = true;
    const submit = ev.target.querySelector('button[type=submit]');
    submit.disabled = true;
    try {
      const res = await api(`/api/workshops/${workshopId}/facilitator/ask`, 'POST', { question });
      history.unshift({ q: question, a: res.answer, flag: !!res.flagged });
      history.length = Math.min(history.length, MAX_HISTORY);
      input.value = '';
      if (res.facilitator) { view = res.facilitator; renderNow(); lastSeenSeq = view.current?.seq || lastSeenSeq; }
      renderHistory();
    } catch (err) {
      toast(err.message || 'Soru gönderilemedi.');
    } finally { busy = false; submit.disabled = false; }
  });

  root.addEventListener('click', async ev => {
    const btn = ev.target.closest('[data-defne]');
    if (!btn || !workshopId) return;
    btn.disabled = true;
    try {
      view = await api(`/api/workshops/${workshopId}/facilitator`, 'POST', { action: btn.dataset.defne, revision: view?.revision });
      renderNow();
    } catch (err) { toast(err.message || 'İşlem yapılamadı.'); await poll(); }
  });

  setOpen(open);
  renderNow();
  poll();
  setInterval(poll, POLL_MS);
  return { refresh: poll };
}
