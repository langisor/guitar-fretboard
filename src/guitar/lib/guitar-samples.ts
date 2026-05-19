// lib/guitar-samples.ts

/**
 * كل sample مع MIDI note number المقابل له.
 * MIDI: C4 = 60, كل semitone = +1
 * الحساب: (octave + 1) * 12 + semitoneInOctave
 */

const SEMITONE: Record<string, number> = {
  C: 0,
  Cs: 1,
  D: 2,
  Ds: 3,
  E: 4,
  F: 5,
  Fs: 6,
  G: 7,
  Gs: 8,
  A: 9,
  As: 10,
  B: 11,
};

export function noteNameToMidi(sampleKey: string): number {
  // مثال: "Cs4" → note="Cs", octave=4
  const match = sampleKey.match(/^([A-G]s?)(\d)$/);
  if (!match) throw new Error(`Invalid sample key: ${sampleKey}`);
  const [, note, oct] = match;
  return (parseInt(oct) + 1) * 12 + SEMITONE[note];
}

// جميع الـ samples المتاحة
export const SAMPLE_KEYS = [
  "A2",
  "A3",
  "A4",
  "A5",
  "As5",
  "B1",
  "B2",
  "B3",
  "B4",
  "Cs3",
  "Cs4",
  "Cs5",
  "D2",
  "D3",
  "D5",
  "Ds4",
  "E2",
  "E3",
  "E4",
  "E5",
  "Fs2",
  "Fs3",
  "Fs4",
  "Fs5",
  "G3",
  "G5",
  "Gs2",
  "Gs4",
  "Gs5",
] as const;

export type SampleKey = (typeof SAMPLE_KEYS)[number];

// خريطة: sampleKey → MIDI number
export const SAMPLE_MIDI_MAP = new Map<SampleKey, number>(
  SAMPLE_KEYS.map((key) => [key, noteNameToMidi(key)]),
);

// مسار الملف
export function samplePath(key: SampleKey): string {
  return `/audio/samples/${key}.mp3`;
}

/**
 * تحويل اسم النوتة بصيغة noodler (مثل "A4", "C#3") إلى MIDI
 * noodler يستخدم "#" أما ملفاتنا تستخدم "s"
 */
export function noodlerNoteToMidi(fullName: string): number {
  // مثال: "C#4" أو "A4"
  const match = fullName.match(/^([A-G]#?)(\d)$/);
  if (!match) return -1;
  const [, note, oct] = match;
  const normalized = note.replace("#", "s"); // "C#" → "Cs"
  return (parseInt(oct) + 1) * 12 + (SEMITONE[normalized] ?? -1);
}

/**
 * إيجاد أقرب sample وحساب الـ detune بالـ cents
 * 1 semitone = 100 cents
 */
export function findNearestSample(targetMidi: number): {
  key: SampleKey;
  detuneCents: number;
} {
  let nearest: SampleKey = SAMPLE_KEYS[0];
  let minDist = Infinity;

  for (const [key, midi] of SAMPLE_MIDI_MAP) {
    const dist = Math.abs(midi - targetMidi);
    if (dist < minDist) {
      minDist = dist;
      nearest = key;
    }
  }

  const sampleMidi = SAMPLE_MIDI_MAP.get(nearest)!;
  const detuneCents = (targetMidi - sampleMidi) * 100;

  return { key: nearest, detuneCents };
}
