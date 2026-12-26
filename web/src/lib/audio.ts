// Web Audio synthesized sound effects + gentle background music + Turkish TTS (native on Capacitor)
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { TextToSpeech } from '@capacitor-community/text-to-speech';

const isNative = () => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

let ctx: AudioContext | null = null;
let muted = false;
let musicPlaying = false;
let musicTimer: number | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function setMuted(m: boolean) {
  muted = m;
  if (m) stopMusic();
}

export function isMuted(): boolean {
  return muted;
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.14, delay = 0) {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

export function playClick() {
  tone(520, 0.06, 'triangle', 0.08);
  if (isNative()) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});
}

export function playCorrect() {
  tone(523.25, 0.12, 'triangle', 0.16, 0);
  tone(659.25, 0.12, 'triangle', 0.16, 0.08);
  tone(783.99, 0.22, 'triangle', 0.18, 0.16);
  if (isNative()) Haptics.notification({ type: NotificationType.Success }).catch(() => {});
}

export function playAlmost() {
  tone(440, 0.12, 'sine', 0.13, 0);
  tone(554.37, 0.18, 'sine', 0.13, 0.1);
}

export function playWrong() {
  tone(330, 0.16, 'sine', 0.11, 0);
  tone(261.63, 0.24, 'sine', 0.11, 0.12);
  if (isNative()) Haptics.notification({ type: NotificationType.Warning }).catch(() => {});
}

export function playLevelUp() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => tone(n, 0.22, 'triangle', 0.16, i * 0.09));
  if (isNative()) Haptics.notification({ type: NotificationType.Success }).catch(() => {});
}

export function playCheer() {
  const notes = [587.33, 739.99, 880, 1174.66];
  notes.forEach((n, i) => tone(n, 0.18, 'sine', 0.14, i * 0.08));
  if (isNative()) Haptics.notification({ type: NotificationType.Success }).catch(() => {});
}

export function playGentleBeep() {
  tone(660, 0.09, 'sine', 0.055);
}

export function playLastSecondAlarm() {
  tone(880, 0.14, 'triangle', 0.17, 0);
  tone(1046.5, 0.22, 'triangle', 0.18, 0.12);
  if (isNative()) Haptics.notification({ type: NotificationType.Warning }).catch(() => {});
}

// Soft lullaby-like background melody loop
const MELODY = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];
let step = 0;

export function startMusic() {
  if (muted || musicPlaying) return;
  musicPlaying = true;
  const tick = () => {
    if (!musicPlaying || muted) return;
    tone(MELODY[step % MELODY.length], 0.45, 'sine', 0.03);
    step++;
    musicTimer = window.setTimeout(tick, 650);
  };
  tick();
}

export function stopMusic() {
  musicPlaying = false;
  if (musicTimer !== null) {
    clearTimeout(musicTimer);
    musicTimer = null;
  }
}

export function speakTr(text: string) {
  if (muted) return;
  if (isNative()) {
    TextToSpeech.stop().catch(() => {});
    TextToSpeech.speak({
      text,
      lang: 'tr-TR',
      rate: 0.92,
      pitch: 1.0,
      volume: 1.0,
    }).catch(() => {});
    return;
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'tr-TR';
    u.rate = 0.92;
    const voices = window.speechSynthesis.getVoices();
    const tr = voices.find((v) => v.lang.toLowerCase().startsWith('tr'));
    if (tr) u.voice = tr;
    window.speechSynthesis.speak(u);
  } catch {
    // ignore
  }
}

export function stopSpeaking() {
  if (isNative()) {
    TextToSpeech.stop().catch(() => {});
    return;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
