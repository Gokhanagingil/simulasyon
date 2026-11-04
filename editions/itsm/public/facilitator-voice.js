// Tarayıcı konuşma sentezi için sağlayıcıdan bağımsız ses yönergesi.
// Sunucu her anlatıma bir ruh hâli (mood) ve tempo (pace) ekler; burada bunlar hız/perde ve cümle aralarına çevrilir.
export const PROSODY = {
  warm: { rate: 1.0, pitch: 1.05, gap: 260 },
  playful: { rate: 1.05, pitch: 1.15, gap: 320 },
  urgent: { rate: 1.12, pitch: 1.0, gap: 140 },
  serious: { rate: 0.94, pitch: 0.95, gap: 360 },
  alert: { rate: 1.05, pitch: 1.05, gap: 220 },
  calm: { rate: 0.9, pitch: 0.97, gap: 480 },
};

export function prosody(mood, pace = 'normal') {
  const p = PROSODY[mood] || PROSODY.warm;
  const factor = pace === 'fast' ? 1.08 : pace === 'slow' ? 0.92 : 1;
  return { rate: Math.round(p.rate * factor * 100) / 100, pitch: p.pitch, gap: p.gap };
}

// Cümlelere bölmek, sentezleyicinin tek nefeste okumasını önler ve doğal duraklama verir.
export function splitSentences(text) {
  return String(text || '').replace(/\s+/g, ' ').trim()
    .split(/(?<=[.!?…])\s+(?=[A-ZÇĞİÖŞÜ0-9"“])/u)
    .map(s => s.trim()).filter(Boolean);
}

// Doğal (nöral) Türkçe sesler önceliklidir; ör. Edge'deki "Online (Natural)" sesler, Chrome'daki Google Türkçe.
export function chooseVoice(voices, preferredName = '') {
  const turkish = (voices || []).filter(v => /^tr(-|_|$)/i.test(v.lang || ''));
  if (!turkish.length) return null;
  if (preferredName) { const exact = turkish.find(v => v.name === preferredName); if (exact) return exact; }
  const score = v => (/natural|neural|online/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 2 : 0) + (/emel|ahmet|filiz|yelda/i.test(v.name) ? 1 : 0) + (v.localService === false ? 1 : 0);
  return [...turkish].sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name))[0];
}

export function createSpeaker(synth = globalThis.speechSynthesis, Utterance = globalThis.SpeechSynthesisUtterance) {
  let token = 0, preferred = '';
  const available = () => !!synth && !!Utterance;
  return {
    available,
    voices: () => (available() ? synth.getVoices() : []),
    setPreferred(name) { preferred = name || ''; },
    stop() { token += 1; if (available()) synth.cancel(); },
    // Tüm cümleler bitince çözülür; stop() çağrılırsa false döner.
    speak(text, mood, pace, { onStart, onEnd } = {}) {
      if (!available()) return Promise.resolve(false);
      this.stop();
      const mine = token, voice = chooseVoice(synth.getVoices(), preferred), p = prosody(mood, pace), parts = splitSentences(text);
      onStart?.();
      return new Promise(resolve => {
        const next = index => {
          if (mine !== token) { resolve(false); return; }
          if (index >= parts.length) { onEnd?.(); resolve(true); return; }
          const u = new Utterance(parts[index]);
          u.lang = voice?.lang || 'tr-TR'; if (voice) u.voice = voice; u.rate = p.rate; u.pitch = p.pitch;
          u.onend = () => setTimeout(() => next(index + 1), p.gap);
          u.onerror = () => { if (mine === token) { onEnd?.(); } resolve(false); };
          synth.speak(u);
        };
        next(0);
      });
    },
  };
}
