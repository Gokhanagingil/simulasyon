// Uçtan uca deneyim: pakete duyarlı arayüz verisi, ekip kararı, Defne'nin sonuç anlatımı ve soru yanıtlama kalitesi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, hashPassword, verifyPassword, digest } from '../server/store.js';
import { createHandler } from '../server/handler.js';
import { loadPack, loadScenario } from '../server/content.js';
import { validateScenario } from '../server/scenario-config.js';
import { packFeatures } from '../server/itsm-engine.js';
import { createBrain, offlineAnswer, DEFAULT_MODEL } from '../server/facilitator-brain.js';
import { matchTopic, matchGuide, ITIL_TOPICS } from '../server/facilitator-knowledge.js';
import { leaks, secretFragments, publicContext } from '../server/facilitator.js';

const v2 = loadPack('itsm-v2');
const v1 = loadScenario();

async function fixture(t, scenario = v2, facilitator = {}) {
  const store = createStore(':memory:', scenario, { username: 'trainer', password: 'test-only-password' });
  t.after(() => store.db.close());
  const handler = createHandler({ store, scenario, passwords: { hashPassword, verifyPassword, digest }, facilitator });
  const client = () => {
    let cookie = '';
    return async (path, method = 'GET', body) => {
      const response = await handler(new Request('https://test.invalid' + path, { method, headers: { cookie, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }));
      if (response.headers.has('set-cookie')) cookie = response.headers.get('set-cookie').split(';')[0];
      return { status: response.status, body: await response.json() };
    };
  };
  const trainer = client();
  const login = await trainer('/api/auth/login', 'POST', { username: 'trainer', password: 'test-only-password' });
  const path = `/api/workshops/${login.body.workshops[0].id}`;
  const members = {};
  for (const [username, roleId] of [['masa', 'R2'], ['teknik', 'R4'], ['sla', 'R8']]) {
    await trainer(path + '/members', 'POST', { username, name: username, password: 'test-member-password', roleId });
    members[roleId] = client();
    await members[roleId]('/api/auth/login', 'POST', { username, password: 'test-member-password' });
  }
  const itsm = (body, as = trainer) => as(path + '/itsm', 'POST', body);
  const recordOf = (res, id) => res.body.itsm.records.find(r => r.event_id === id);
  return { trainer, members, path, itsm, recordOf };
}

test('login screen gets a public pack summary; v1 keeps its legacy layers, v2 turns them off', async t => {
  const f = await fixture(t);
  const options = (await f.trainer('/api/auth/options')).body;
  assert.deepEqual({ ...options.scenario, welcome: undefined }, { id: 'itsm-v2', name: v2.name, roles: 8, events: 13, minutes: 150, welcome: undefined });
  assert.ok(options.scenario.welcome.quote && options.scenario.welcome.text);
  assert.deepEqual(packFeatures(v2), { animal: false, learning: false, pumpLab: false, legacyPack: false });
  assert.deepEqual(packFeatures(v1), { animal: true, learning: true, pumpLab: true, legacyPack: true });
  const state = (await f.members.R2(f.path + '/state')).body;
  assert.deepEqual(state.itsm.features, packFeatures(v2));
  const legacy = await fixture(t, v1);
  await legacy.itsm({ action: 'release', eventId: 'E01' });
  const legacyEvent = (await legacy.members.R2(legacy.path + '/state')).body.itsm.events.find(e => e.id === 'E01');
  assert.equal(legacyEvent.options, undefined, 'v1 pilot keeps free-text proposals without visible options');
});

test('participants see decision options and scenes but never results, scores or expected answers', async t => {
  const f = await fixture(t);
  await f.itsm({ action: 'release', eventId: 'A1-TURN' });
  const ev = (await f.members.R2(f.path + '/state')).body.itsm.events.find(e => e.id === 'A1-TURN');
  const pack = v2.events.find(e => e.id === 'A1-TURN');
  assert.deepEqual(ev.options, pack.choices.map(c => ({ id: c.id, label: c.label })));
  assert.equal(ev.choices, undefined);
  assert.equal(ev.expected, undefined);
  assert.deepEqual(ev.scene, pack.scene);
  assert.equal(ev.storyLine, pack.storyLine);
  const sent = JSON.stringify(ev);
  for (const c of pack.choices) assert.ok(!sent.includes(c.result), c.id);
});

test('team decision: owner proposes an option with a reason, trainer accepts it, everyone sees the outcome and debrief', async t => {
  const f = await fixture(t);
  let state = await f.itsm({ action: 'release', eventId: 'A1-TURN' });
  const record = f.recordOf(state, 'A1-TURN');
  const reason = 'Tek ana kayıt açtık, on çağrıyı bağladık, K2 kapısını açtık.';
  assert.equal((await f.itsm({ action: 'propose', recordId: record.id, note: reason, choiceId: 'A2-FENCE-1' }, f.members.R2)).status, 400, 'option must belong to this card');
  assert.equal((await f.itsm({ action: 'propose', recordId: record.id, note: reason, choiceId: 'A1-TURN-1' }, f.members.R8)).status, 403, 'only the owning role proposes');
  state = await f.itsm({ action: 'propose', recordId: record.id, note: reason, choiceId: 'A1-TURN-1' }, f.members.R2);
  assert.equal(state.status, 200);
  const proposal = state.body.itsm.decisions.find(d => d.kind === 'propose');
  assert.equal(proposal.choice_id, 'A1-TURN-1');
  assert.equal(proposal.choice_label, v2.events[0].choices[0].label);
  assert.equal(f.recordOf(state, 'A1-TURN').status, 'review');
  const trainerView = (await f.trainer(f.path + '/state')).body.itsm.decisions.find(d => d.kind === 'propose');
  assert.equal(trainerView.choice_id, 'A1-TURN-1', 'trainer form can preselect the team option');
  await f.itsm({ action: 'ack', recordId: record.id });
  state = await f.itsm({ action: 'evaluate', recordId: record.id, choiceId: trainerView.choice_id, note: trainerView.note });
  assert.equal(state.status, 200);
  const seen = (await f.members.R8(f.path + '/state')).body.itsm;
  assert.equal(seen.events.find(e => e.id === 'A1-TURN').debrief, v2.events[0].debrief);
  const accepted = seen.decisions.find(d => d.kind === 'evaluate');
  assert.equal(accepted.choice_id, undefined, 'accepted option id stays with the trainer');
  assert.ok(accepted.note.endsWith(v2.events[0].choices[0].result));
});

test('Defne narrates the outcome and the debrief question once a card is accepted', async t => {
  const f = await fixture(t);
  let state = await f.itsm({ action: 'release', eventId: 'A1-NERMIN' });
  const record = f.recordOf(state, 'A1-NERMIN');
  let view = (await f.trainer(f.path + '/facilitator')).body;
  assert.equal(view.script.find(s => s.id === 'S-RESULT-A1-NERMIN'), undefined, 'no result before acceptance');
  await f.itsm({ action: 'ack', recordId: record.id });
  await f.itsm({ action: 'evaluate', recordId: record.id, choiceId: 'A1-NERMIN-1', note: 'Rehber ve sandalye teslim edildi, Nermin Hoca teyit etti.' });
  view = (await f.trainer(f.path + '/facilitator')).body;
  const segment = view.script.find(s => s.id === 'S-RESULT-A1-NERMIN');
  assert.equal(segment.status, 'ready');
  const pack = v2.events.find(e => e.id === 'A1-NERMIN');
  assert.ok(segment.text.includes(pack.choices[0].result));
  assert.ok(segment.text.includes(pack.debrief));
  assert.ok(view.script.findIndex(s => s.id === 'S-RESULT-A1-NERMIN') === view.script.findIndex(s => s.id === 'S-EVENT-A1-NERMIN') + 1);
});

test('model context carries the act lesson, public guides and resolved debriefs without leaking secrets', () => {
  const workshop = { name: 'x', status: 'running' };
  const itsm = { events: v2.events.slice(0, 3).map(e => ({ id: e.id, title: e.title, process: e.process, priority: e.priority, message: e.message })), records: [{ event_id: 'A1-TURN', status: 'resolved', resolved_at: 1 }], metrics: null };
  itsm.events[0].debrief = v2.events[0].debrief;
  const ctx = publicContext({ scenario: v2, workshop, seconds: 15 * 60, durationSeconds: 150 * 60, itsm });
  assert.equal(ctx.phase.id, 'P1');
  assert.equal(ctx.phase.lesson.title, v2.phases[1].lesson.title);
  assert.equal(ctx.guides.length, v2.guides.length);
  assert.equal(ctx.releasedEvents[0].debrief, v2.events[0].debrief);
  assert.equal(leaks(JSON.stringify(ctx), secretFragments(v2, v2.events.map(e => e.id))), false);
});

test('offline answers cover ownership, emergency change, workarounds, the green dashboard, act lessons and pack guides', () => {
  const kind = (q, context = {}) => offlineAnswer(q, context).kind;
  assert.equal(kind('CI sahibi ne iş yapar?'), 'topic:ownership');
  assert.equal(kind('Acil değişiklik nasıl onaylanır, ECAB kim?'), 'topic:emergency');
  assert.equal(kind('Geçici çözüm yeterli mi?'), 'topic:workaround');
  assert.equal(kind('Pano yeşil ama herkes şikâyetçi, neden?'), 'topic:watermelon');
  assert.equal(kind('Durum bildirimi ne sıklıkla yapılır?'), 'topic:comms');
  assert.equal(kind('CMDB nedir?'), 'topic:cmdb');
  const lesson = offlineAnswer('Bu perdenin dersi neydi?', { phase: { lesson: v2.phases[2].lesson } });
  assert.equal(lesson.kind, 'lesson');
  assert.ok(lesson.text.startsWith(v2.phases[2].lesson.title));
  assert.equal(matchGuide('Gün sonu nasıl değerlendirilir?', v2.guides)?.id, 'G10');
  assert.equal(kind('Gün sonu nasıl değerlendirilir?', { guides: v2.guides }), 'guide:G10');
  const next = offlineAnswer('Şimdi ne yapmalıyım?', { releasedEvents: [{ title: 'Turnike kapıda kuyruk yaptı', record: { resolved: false } }, { title: 'Kapanmış', record: { resolved: true } }] });
  assert.ok(next.text.includes('Turnike kapıda kuyruk yaptı') && !next.text.includes('Kapanmış'));
  assert.equal(matchTopic('Bugün hava nasıl?'), null);
});

test('no offline knowledge answer repeats v2 role envelopes, expected answers or results', () => {
  const fragments = secretFragments(v2, v2.events.map(e => e.id));
  for (const topic of ITIL_TOPICS) assert.equal(leaks(topic.answer, fragments), false, topic.id);
  for (const guide of v2.guides) assert.equal(leaks(guide.content, fragments), false, guide.id);
});

test('follow-up questions reach the model with the same participant’s recent questions', async t => {
  const calls = [];
  const client = { beta: { messages: { create: async params => { calls.push(params); return { model: DEFAULT_MODEL, stop_reason: 'end_turn', content: [{ type: 'text', text: `Yanıt ${calls.length}` }], usage: { input_tokens: 1, output_tokens: 1 } }; } } } };
  const f = await fixture(t, v2, { provider: 'anthropic', client });
  const ask = (q, as) => as(f.path + '/facilitator/ask', 'POST', { question: q });
  assert.equal((await ask('Olay ile talep farkı ne?', f.members.R2)).body.answer, 'Yanıt 1');
  assert.equal(calls[0].messages.length, 1);
  await new Promise(r => setTimeout(r, 4100)); // katılımcı başına soru aralığı
  await ask('Peki ya büyük olay?', f.members.R2);
  assert.deepEqual(calls[1].messages.slice(0, 2), [{ role: 'user', content: 'Olay ile talep farkı ne?' }, { role: 'assistant', content: 'Yanıt 1' }]);
  assert.ok(calls[1].messages[2].content.endsWith('Peki ya büyük olay?'));
  await ask('CMDB nedir?', f.members.R8);
  assert.equal(calls[2].messages.length, 1, 'another participant does not inherit the history');
});

test('scene and story line fields are validated when present', () => {
  const broken = structuredClone(v2);
  broken.events[0].scene = { character: '', line: 'x' };
  assert.throws(() => validateScenario(broken), /sahne karakteri/);
  broken.events[0].scene = { character: 'Atlas', line: 'x'.repeat(300) };
  assert.throws(() => validateScenario(broken), /sahne repliği/);
  const ok = structuredClone(v2);
  delete ok.events[0].scene; delete ok.events[0].storyLine;
  assert.doesNotThrow(() => validateScenario(ok));
  const fragments = secretFragments(v2, v2.events.map(e => e.id));
  for (const e of v2.events) assert.equal(leaks(`${e.scene.line} ${e.storyLine}`, fragments), false, e.id);
});
