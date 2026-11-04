import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prosody, splitSentences, chooseVoice, createSpeaker } from '../public/facilitator-voice.js';

test('mood and pace map to bounded rate, pitch and sentence gaps', () => {
  assert.ok(prosody('urgent').rate > prosody('calm').rate);
  assert.ok(prosody('calm').gap > prosody('urgent').gap);
  assert.ok(prosody('warm', 'fast').rate > prosody('warm').rate);
  assert.deepEqual(prosody('unknown'), prosody('warm'));
});

test('Turkish sentences split at punctuation without breaking abbreviations of lowercase words', () => {
  assert.deepEqual(splitSentences('Herkes dinlesin! Turnike bizi tanımıyor. İlk müdahale 4 dakika… Çit alarmda.'), ['Herkes dinlesin!', 'Turnike bizi tanımıyor.', 'İlk müdahale 4 dakika…', 'Çit alarmda.']);
  assert.deepEqual(splitSentences('vb. şeyler olur.'), ['vb. şeyler olur.']);
  assert.deepEqual(splitSentences(''), []);
});

test('natural Turkish voices are preferred and an explicit choice wins', () => {
  const voices = [{ name: 'English', lang: 'en-US' }, { name: 'Microsoft Tolga', lang: 'tr-TR', localService: true }, { name: 'Microsoft Emel Online (Natural) - Turkish (Turkey)', lang: 'tr-TR', localService: false }, { name: 'Google Türkçe', lang: 'tr-TR' }];
  assert.equal(chooseVoice(voices).name, 'Microsoft Emel Online (Natural) - Turkish (Turkey)');
  assert.equal(chooseVoice(voices, 'Google Türkçe').name, 'Google Türkçe');
  assert.equal(chooseVoice([{ name: 'English', lang: 'en-US' }]), null);
});

test('speaker reads sentence by sentence with prosody and can be interrupted', async () => {
  const spoken = [];
  const synth = { getVoices: () => [{ name: 'Google Türkçe', lang: 'tr-TR' }], cancel() {}, speak(u) { spoken.push(u); setTimeout(() => u.onend(), 0); } };
  function Utterance(text) { this.text = text; }
  const speaker = createSpeaker(synth, Utterance);
  assert.equal(await speaker.speak('Bir. İki.', 'urgent'), true);
  assert.deepEqual(spoken.map(u => u.text), ['Bir.', 'İki.']);
  assert.equal(spoken[0].lang, 'tr-TR');
  assert.equal(spoken[0].rate, 1.12);
  const pending = speaker.speak('Üç. Dört. Beş.', 'calm');
  speaker.stop();
  assert.equal(await pending, false);
  assert.equal(createSpeaker(undefined, undefined).available(), false);
});
