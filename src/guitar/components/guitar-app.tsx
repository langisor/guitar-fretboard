// components/guitar/GuitarApp.tsx
"use client";

import { useState } from "react";
import { useGuitarSampler } from "@/guitar/hooks/use-guitar-sampler";
import { useScale } from "@/guitar/hooks/use-scale";
import type { NoteName, ScaleType } from "noodler/scale";
import { StringRow } from "@/guitar/components/string-row";
// أوتار الغيتار القياسية
const GUITAR_STRINGS: Array<{ note: NoteName; octave: number }> = [
  { note: "E", octave: 4 },
  { note: "B", octave: 3 },
  { note: "G", octave: 3 },
  { note: "D", octave: 3 },
  { note: "A", octave: 2 },
  { note: "E", octave: 2 },
];

export function GuitarApp() {
  const { playNote } = useGuitarSampler();
  const [root, setRoot] = useState<NoteName>("A");
  const [scaleType, setScaleType] = useState<ScaleType>("pentatonic-minor");
  const scale = useScale(root, scaleType);

  // نوت السلّم كـ Set للتحقق السريع
  const scaleNoteNames = new Set(scale.notes.map((n) => n.name));

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold">🎸 Guitar App</h1>

      {/* Controls */}
      <div className="flex gap-4">
        <select
          value={root}
          onChange={(e) => setRoot(e.target.value as NoteName)}
          className="bg-zinc-800 rounded px-3 py-1"
        >
          {[
            "C",
            "C#",
            "D",
            "D#",
            "E",
            "F",
            "F#",
            "G",
            "G#",
            "A",
            "A#",
            "B",
          ].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        <select
          value={scaleType}
          onChange={(e) => setScaleType(e.target.value as ScaleType)}
          className="bg-zinc-800 rounded px-3 py-1"
        >
          <option value="pentatonic-minor">Pentatonic Minor</option>
          <option value="pentatonic-major">Pentatonic Major</option>
          <option value="blues">Blues</option>
          <option value="major">Major</option>
          <option value="minor">Minor</option>
        </select>
      </div>

      {/* الفريتبورد */}
      <div className="space-y-1">
        {GUITAR_STRINGS.map((string, i) => (
          <StringRow
            key={i}
            stringNote={string.note}
            octave={string.octave}
            scaleNoteNames={scaleNoteNames}
            onPlay={playNote}
            fretCount={12}
          />
        ))}
      </div>
    </div>
  );
}
