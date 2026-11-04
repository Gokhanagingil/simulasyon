// Senaryo v2 "Büyük Açılış Günü" · 150 dakikalık taslak, perde dersleri ve CI sahipliği.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, hashPassword, verifyPassword, digest } from '../server/store.js';
import { createHandler } from '../server/handler.js';
import { loadPack, loadScenario } from '../server/content.js';
import { validateScenario } from '../server/scenario-config.js';
import { animalEnabled } from '../server/animal-encounter.js';
import { learningEnabled } from '../server/learning.js';
import { buildRunOfShow, leaks, secretFragments, MOODS } from '../server/facilitator.js';
import { impactOf } from '../public/cmdb-impact.js';

const v2 = loadPack('itsm-v2');
const v1 = loadScenario();
// Motorda ve istemcide v1'e özel davranış bağlanmış olay kimlikleri; v2 bunlarla çakışmamalı.
const V1_HOOKED_IDS = ['E01', 'E02', 'E03', 'E05', 'E06', 'E07', 'E09', 'E10', 'E11', 'E12'];

test('v2 pack loads as a separate ITSM pack and leaves v1 as the default', () => {
  assert.equal(v2.id, 'itsm-v2');
  assert.equal(v2.engine, 'itsm');
  assert.equal(loadPack().id, 'itsm-v1');
  assert.throws(() => loadPack('../itsm-v1'), /Bilinmeyen senaryo paketi/);
  assert.deepEqual(v2.phases.map(p => p.id), ['P0', 'P1', 'P2', 'ARA', 'P3', 'P4']);
  assert.equal(v2.phases.reduce((n, p) => n + p.minutes, 0), 150);
});

test('v2 does not trigger v1-only engine hooks (animal, learning, fixed event ids)', () => {
  for (const e of v2.events) assert.ok(!V1_HOOKED_IDS.includes(e.id), e.id);
  assert.equal(animalEnabled(v2), false);
  assert.equal(learningEnabled(v2), false);
  // Rol kimlikleri itsm-authority.js içindeki kayıt türü yetkileriyle aynı anlamı taşır.
  assert.deepEqual(v2.roles.map(r => r.id), v1.roles.map(r => r.id));
  assert.deepEqual(v2.zones.map(z => z.id), v1.zones.map(z => z.id));
});

const inPhase = (id) => { let start = 0; for (const p of v2.phases) { if (p.id === id) return [start, start + p.minutes]; start += p.minutes; } };
const act = id => { const [a, b] = inPhase(id); return v2.events.filter(e => e.minute >= a && e.minute < b); };

test('every act exercises its ITIL practices with a real team decision', () => {
  const act1 = act('P1'), act2 = act('P2'), act3 = act('P3'), act4 = act('P4');
  assert.ok(act1.some(e => e.recordType === 'incident'));
  assert.ok(act1.filter(e => e.recordType === 'request').length >= 2, 'catalog request and loud-sponsor request');
  assert.ok(act2.some(e => e.recordType === 'incident' && e.priority === 'P1' && /büyük olay/i.test(e.process)));
  assert.ok(act2.some(e => e.recordType === 'change' && /acil/i.test(e.process)));
  assert.ok(act2.some(e => /[iİ]letişim/.test(e.process)));
  assert.ok(act3.some(e => e.recordType === 'incident'));
  assert.ok(act3.some(e => e.recordType === 'problem' && /CMDB/.test(e.process)));
  assert.ok(act3.some(e => e.recordType === 'change' && /Normal değişiklik/.test(e.process)));
  assert.ok(act3.some(e => /CI sahipliği/.test(e.process) && e.recordType === 'task'));
  assert.ok(act4.some(e => e.recordType === 'knowledge'));
  assert.ok(act4.some(e => /Hizmet seviyesi/.test(e.process)));
  assert.deepEqual(v2.events.filter(e => e.finale).map(e => e.id), ['A4-CSI']);
  assert.equal(act('P0').length, 0, 'opening act releases no events');
  assert.equal(act('ARA').length, 0, 'break releases no events');
  assert.equal(v2.events.length, act1.length + act2.length + act3.length + act4.length);
  for (const e of v2.events) {
    const best = Math.max(...e.choices.map(c => c.score));
    assert.ok(e.choices.some(c => c.score === best && c.resolve), `${e.id}: best choice closes the record`);
    assert.ok(e.choices.some(c => c.score < best), `${e.id}: there is a real decision`);
  }
});

test('closure chains: major incident needs change and comms; problem needs change; change needs CI owner sign-off', () => {
  const best = id => v2.events.find(e => e.id === id).choices.find(c => c.score === 5);
  assert.deepEqual([...best('A2-FENCE').requiresResolved].sort(), ['A2-CALL', 'A2-ECHG']);
  assert.deepEqual(best('A3-PRB').requiresResolved, ['A3-CAB']);
  assert.deepEqual(best('A3-CAB').requiresResolved, ['A3-CMDB']);
  assert.deepEqual(best('A3-PUMP').requiresResolved, [], 'an incident closes with a workaround; it does not wait for the problem');
  const broken = structuredClone(v2);
  broken.phases[1].lesson = { title: 'x', text: 'Ders metni', mood: 'shouting' };
  assert.throws(() => validateScenario(broken), /ses tonu/);
  delete broken.phases[1].lesson.mood; broken.phases[1].lesson.text = '';
  assert.throws(() => validateScenario(broken), /lesson metni/);
});

test('every CI has an owner and the CMDB data supports the act 3 story', () => {
  const roles = new Set(v2.roles.map(r => r.id));
  for (const ci of v2.cis) assert.ok(roles.has(ci.owner), `${ci.id} owner`);
  for (const ci of v2.cis.filter(c => c.kind === 'animal')) assert.equal(ci.owner, 'R3', `${ci.id}: animals are owned by animal care`);
  const p2 = v2.cis.find(c => c.id === 'CI-P2');
  assert.match(p2.name, /Yedek/, 'the “backup” label is what misleads the team');
  assert.equal(p2.dependsOn, v2.cis.find(c => c.id === 'CI-P1').dependsOn, 'both pumps share one panel');
  const b1 = impactOf(v2, 'CI-B1');
  for (const id of ['CI-P1', 'CI-P2', 'CI-NET', 'CI-TURN', 'CI-PORTAL', 'CI-SENSOR', 'CI-PA', 'CI-HIPPO']) assert.ok(b1.cis.includes(id), id);
  assert.deepEqual([...b1.services].sort(), v2.services.map(s => s.id).sort(), 'one panel reaches every service');
  assert.deepEqual([...b1.ciOwners].sort(), ['R2', 'R3', 'R4'], 'the CAB must hear three CI owners');
  assert.deepEqual(b1.unowned, []);
  assert.deepEqual(impactOf(v2, 'CI-P2').cis, []);
  assert.equal(impactOf(v2, 'CI-NOPE'), null);
  const broken = structuredClone(v2);
  broken.cis[0].owner = 'R99';
  assert.throws(() => validateScenario(broken), /CI sahibi/);
});

test('run of show follows lesson → play → review rhythm for every act', () => {
  const script = buildRunOfShow(v2);
  const at = id => script.findIndex(s => s.id === id);
  for (const p of ['P1', 'P2', 'P3', 'P4']) for (const k of ['LESSON', 'REVIEW']) assert.ok(at(`S-${k}-${p}`) >= 0, `S-${k}-${p}`);
  assert.ok(at('S-LESSON-P0') >= 0);
  assert.ok(!script.some(s => s.id.endsWith('-ARA') && s.kind !== 'phase'), 'the break has no lesson');
  assert.ok(at('S-FIRST') < at('S-LESSON-P0'));
  assert.ok(at('S-REVIEW-P1') < at('S-PHASE-P2') && at('S-PHASE-P2') < at('S-LESSON-P2'));
  assert.ok(at('S-PHASE-P1') < at('S-LESSON-P1'));
  assert.ok(at('S-REVIEW-P2') < at('S-PHASE-ARA'), 'act 2 is reviewed before the break');
  assert.ok(at('S-PHASE-P3') < at('S-LESSON-P3'));
  assert.ok(at('S-REVIEW-P4') < at('S-CLOSING'));
  assert.deepEqual(script.find(s => s.id === 'S-REVIEW-P1').when, { type: 'phase', phase: 'P2' });
  assert.deepEqual(script.find(s => s.id === 'S-REVIEW-P2').when, { type: 'phase', phase: 'ARA' });
  assert.deepEqual(script.find(s => s.id === 'S-REVIEW-P3').when, { type: 'phase', phase: 'P4' });
  assert.deepEqual(script.find(s => s.id === 'S-REVIEW-P4').when, { type: 'closing' });
  for (const s of script) { assert.ok(MOODS[s.mood], `${s.id}: ${s.mood}`); assert.ok(s.text.trim().length > 10, s.id); }
  assert.equal(script.find(s => s.id === 'S-EVENT-A2-FENCE').mood, 'urgent');
  assert.equal(script.find(s => s.id === 'S-EVENT-A1-NERMIN').mood, 'warm');
  // Ders alanı olmayan v1 paketinde ders/değerlendirme bölümü üretilmez.
  assert.ok(!buildRunOfShow(v1).some(s => ['lesson', 'review'].includes(s.kind)));
});

test('lessons and reviews never repeat role envelopes, expected answers or choice results', () => {
  const script = buildRunOfShow(v2);
  const allReleased = secretFragments(v2, v2.events.map(e => e.id));
  for (const s of script.filter(s => ['lesson', 'review', 'intro'].includes(s.kind))) {
    assert.equal(leaks(s.text, allReleased), false, s.id);
    // Ders ve değerlendirme olay kartlarından önce okunabilir; henüz yayınlanmamış olay metnini de içermemeli.
    assert.equal(leaks(s.text, secretFragments(v2, [])), false, `${s.id} (unreleased)`);
  }
  for (const s of script.filter(s => s.kind === 'event')) assert.equal(leaks(s.text, allReleased), false, s.id);
});

async function fixture(t) {
  const store = createStore(':memory:', v2, { username: 'trainer', password: 'test-only-password' });
  t.after(() => store.db.close());
  const handler = createHandler({ store, scenario: v2, passwords: { hashPassword, verifyPassword, digest } });
  let cookie = '';
  const call = async (path, method = 'GET', body) => {
    const response = await handler(new Request('https://test.invalid' + path, { method, headers: { cookie, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined }));
    if (response.headers.has('set-cookie')) cookie = response.headers.get('set-cookie').split(';')[0];
    return { status: response.status, body: await response.json() };
  };
  const login = await call('/api/auth/login', 'POST', { username: 'trainer', password: 'test-only-password' });
  const path = `/api/workshops/${login.body.workshops[0].id}`;
  const action = body => call(path + '/itsm', 'POST', body);
  const recordOf = (res, id) => res.body.itsm.records.find(r => r.event_id === id);
  return { call, path, action, recordOf };
}

test('act 2 plays end to end in the engine: major incident waits for change and comms', async (t) => {
  const f = await fixture(t);
  assert.equal((await f.action({ action: 'release', eventId: 'A2-ECHG' })).status, 409, 'change needs the major incident first');
  let state = await f.action({ action: 'release', eventId: 'A2-FENCE' });
  assert.equal(state.status, 200);
  const fence = f.recordOf(state, 'A2-FENCE');
  assert.equal(fence.priority, 'P1');
  assert.ok(state.body.itsm.effects.includes('fence'));
  await f.action({ action: 'ack', recordId: fence.id });
  const note = 'Lider atandı, alan kapatıldı, saha teyidi alındı.';
  assert.equal((await f.action({ action: 'evaluate', recordId: fence.id, choiceId: 'A2-FENCE-1', note })).status, 409);
  for (const id of ['A2-ECHG', 'A2-CALL']) {
    state = await f.action({ action: 'release', eventId: id });
    const record = f.recordOf(state, id);
    await f.action({ action: 'ack', recordId: record.id });
    state = await f.action({ action: 'evaluate', recordId: record.id, choiceId: `${id}-1`, note: 'Ekip kararını gerekçesiyle kayda geçirdi.' });
    assert.equal(state.status, 200, id);
  }
  state = await f.action({ action: 'evaluate', recordId: fence.id, choiceId: 'A2-FENCE-1', note });
  assert.equal(state.status, 200);
  assert.ok(f.recordOf(state, 'A2-FENCE').resolved_at);
  assert.ok(!state.body.itsm.effects.includes('fence'));
  assert.equal(state.body.itsm.metrics.score, 15);
});

test('facilitator console serves v2 lessons in order as acts are reached', async (t) => {
  const f = await fixture(t);
  const view = (await f.call(f.path + "/facilitator")).body;
  const ready = view.script.filter(s => s.status === 'ready').map(s => s.id);
  assert.ok(ready.includes('S-LESSON-P0'));
  assert.ok(!ready.includes('S-LESSON-P1'), 'act 1 lesson waits for act 1');
  assert.equal(view.script.find(s => s.id === 'S-REVIEW-P1').status, 'waiting');
});

test('the whole 150-minute day plays end to end and reaches the finale', async (t) => {
  const f = await fixture(t);
  const note = 'Ekip kararını gerekçesi ve kanıtıyla kayda geçirdi.';
  let state;
  for (const e of [...v2.events].sort((a, b) => a.minute - b.minute)) {
    state = await f.action({ action: 'release', eventId: e.id });
    assert.equal(state.status, 200, e.id);
    await f.action({ action: 'ack', recordId: f.recordOf(state, e.id).id });
  }
  const evaluate = id => f.action({ action: 'evaluate', recordId: f.recordOf(state, id).id, choiceId: `${id}-1`, note });
  // Sahip doğrulaması olmadan değişiklik, değişiklik olmadan problem kapanmaz.
  assert.equal((await evaluate('A3-PRB')).status, 409);
  assert.equal((await evaluate('A3-CAB')).status, 409);
  const order = ['A1-TURN', 'A1-NERMIN', 'A1-VIP', 'A2-ECHG', 'A2-CALL', 'A2-FENCE', 'A3-PUMP', 'A3-CMDB', 'A3-CAB', 'A3-PRB', 'A4-SLA', 'A4-KB', 'A4-CSI'];
  assert.deepEqual([...order].sort(), v2.events.map(e => e.id).sort());
  for (const id of order) { state = await evaluate(id); assert.equal(state.status, 200, id); }
  assert.equal(state.body.itsm.finale, true);
  assert.equal(state.body.itsm.metrics.score, 5 * v2.events.length);
  assert.equal(state.body.itsm.cis.find(c => c.id === 'CI-B1').owner, 'R4', 'participants see CI owners');
  const view = (await f.call(f.path + '/facilitator')).body;
  for (const id of ['S-REVIEW-P4', 'S-CLOSING']) assert.equal(view.script.find(s => s.id === id).status, 'ready', id);
});
