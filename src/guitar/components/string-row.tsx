// components/guitar/StringRow.tsx
"use client";

import { noteToFrequency } from "noodler/scale";

// نوت الكروماتيك بالترتيب
const CHROMATIC = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];

interface Props {
  stringNote: string;
  octave: number;
  scaleNoteNames: Set<string>;
  onPlay: (note: string) => void;
  fretCount: number;
}

export function StringRow({ stringNote, octave, scaleNoteNames, onPlay, fretCount }: Props) {
  const startIndex = CHROMATIC.indexOf(stringNote);

  const frets = Array.from({ length: fretCount + 1 }, (_, fret) => {
    const noteIndex = (startIndex + fret) % 12;
    const noteOctave = octave + Math.floor((startIndex + fret) / 12);
    const noteName = CHROMATIC[noteIndex];
    const fullName = `${noteName}${noteOctave}`;
    const isInScale = scaleNoteNames.has(fullName);

    return { noteName, fullName, isInScale, fret };
  });

  return (
    <div className="flex items-center gap-0.5">
      {frets.map(({ noteName, fullName, isInScale, fret }) => (
        <button
          key={fret}
          onPointerDown={() => onPlay(fullName)}
          className={`
            w-12 h-10 rounded text-xs font-bold transition-all
            ${fret === 0 ? "bg-zinc-700 border-r-4 border-zinc-400" : ""}
            ${isInScale
              ? "bg-amber-500 hover:bg-amber-400 text-black"
              : "bg-zinc-800 hover:bg-zinc-700 text-zinc-400"
            }
          `}
        >
          {isInScale ? noteName : ""}
        </button>
      ))}
    </div>
  );
}