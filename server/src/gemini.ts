import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Level, Question } from '../../shared/types.ts';
import { MEDIA_DIR } from './db.ts';

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

export async function generateQuestionsWithGemini(
  apiKey: string,
  skill: string,
  grade: number,
  difficulty: Level,
  count: number,
): Promise<Question[]> {
  const skillGuide =
    skill === 't1.object'
      ? `Türkçe 1. sınıf "Resimdeki nesnenin adını yaz" soruları üret. type="text_input", prompt="Resimdeki nesnenin adını yaz.", answer=["kelime"], emoji="tek bir uygun emoji", explanation="kısa açıklama". Zorluk ${difficulty}/5 (1=kısa kolay kelimeler, 5=uzun veya ç/ğ/ş/ö/ü içeren kelimeler).`
      : skill === 't1.read'
        ? `Türkçe 1. sınıf sesli okuma cümleleri üret. type="read_aloud", prompt="cümle", syllables="he-ce-len-miş cüm-le", emoji="tek bir uygun emoji". Zorluk ${difficulty}/5 (1=2-3 kelime, 5=2-3 kısa cümle).`
        : `${grade}. sınıf Matematik (${skill}) için Türkçe sözel/çoktan seçmeli sorular üret. type="multiple_choice" (choices: string[], answer: 0..2) veya type="number_input" (answer: sayı). Zorluk ${difficulty}/5.`;

  const sys = `Sen Türk ilkokul öğretmenisin. Sadece geçerli JSON döndür: {"questions":[...]}.
Her soru şu alanlara sahip olsun:
- "type": "multiple_choice" | "number_input" | "text_input" | "read_aloud"
- "prompt": string (Türkçe)
- "display": optional string
- "emoji": optional string (1 emoji)
- "choices": optional string[] (multiple_choice için 3 şık)
- "answer": number (multiple_choice için doğru indeks veya number_input için sayı) veya string[] (text_input için)
- "explanation": optional string (kısa çocuk dostu açıklama)
- "syllables": optional string (read_aloud için tireli heceleme)
Tam olarak ${count} soru üret. ${skillGuide}`;

  const res = await fetch(`${GEMINI_BASE}/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: sys }] }],
      generationConfig: { responseMimeType: 'application/json', temperature: 0.7 },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API hatası (${res.status}): ${errText.slice(0, 180)}`);
  }

  const data = (await res.json()) as any;
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini boş yanıt döndürdü.');

  const parsed = JSON.parse(text);
  const arr = Array.isArray(parsed) ? parsed : parsed.questions;
  if (!Array.isArray(arr)) throw new Error('Gemini JSON formatı beklenenden farklı.');

  return arr.slice(0, count).map((raw: any) => ({
    id: `ai-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`,
    skill,
    grade,
    difficulty,
    type: raw.type || 'multiple_choice',
    prompt: String(raw.prompt || ''),
    display: raw.display ? String(raw.display) : undefined,
    emoji: raw.emoji ? String(raw.emoji) : undefined,
    choices: Array.isArray(raw.choices) ? raw.choices : undefined,
    answer: raw.answer,
    explanation: raw.explanation ? String(raw.explanation) : undefined,
    syllables: raw.syllables ? String(raw.syllables) : undefined,
    source: 'ai',
  }));
}

export async function generateCartoonImageWithGemini(apiKey: string, subjectWord: string): Promise<string | null> {
  try {
    const prompt = `Cute flat 2D cartoon illustration of "${subjectWord}" for a children's learning app, playful Toca Boca style, thick soft rounded outlines, bright pastel colors, centered on a pure white background, no text, no letters.`;
    const res = await fetch(`${GEMINI_BASE}/gemini-2.5-flash-image:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseModalities: ['IMAGE'] },
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as any;
    const part = data?.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData?.data);
    if (!part) return null;
    const buf = Buffer.from(part.inlineData.data, 'base64');
    const ext = part.inlineData.mimeType?.includes('jpeg') ? '.jpg' : '.png';
    const dir = path.join(MEDIA_DIR, 'ai');
    fs.mkdirSync(dir, { recursive: true });
    const filename = `ai-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}${ext}`;
    fs.writeFileSync(path.join(dir, filename), buf);
    return `ai/${filename}`;
  } catch {
    return null;
  }
}
