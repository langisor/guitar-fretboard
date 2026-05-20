"use client";

import { useState } from "react";
import { Chord } from "tonal";
import { useGuitarTune } from "../hooks/use-guitar-tone";

const CHORDS_LIST = ["Cmaj7", "Amin7", "Gmaj7", "D7", "Emin7"];

export default function GuitarChordPlayer() {
 const [selectedChord, setSelectedChord] = useState<string>("Cmaj7");
 const { isLoaded, playGuitarNotes } = useGuitarTune();

 // Calculate notes array via Tonal, anchoring down to guitar-friendly octaves (Octave 3)
 const chordData = Chord.get(selectedChord);
 const guitarNotes = chordData.notes.map((note, index) => {
  // Basic voicing layout logic: raise later notes to span octaves cleanly
  const octave = index > 2 ? 4 : 3;
  return `${note}${octave}`;
 });

 return (
  <div className="mx-auto max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl dark:border-neutral-800 dark:bg-neutral-900">
   <div className="flex items-center justify-between">
    <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Guitar Sampler</h2>
    {/* Status Indicator */}
    <span
     className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${isLoaded
      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
      : "bg-amber-100 text-amber-800 animate-pulse dark:bg-amber-950 dark:text-amber-300"
      }`}
    >
     {isLoaded ? "Ready" : "Loading MP3s..."}
    </span>
   </div>

   {/* Selectors */}
   <div className="mt-4 grid grid-cols-5 gap-2">
    {CHORDS_LIST.map((chord) => (
     <button
      key={chord}
      onClick={() => setSelectedChord(chord)}
      className={`cursor-pointer rounded-lg py-1.5 text-center text-xs font-medium transition-all ${selectedChord === chord
       ? "bg-indigo-600 text-white shadow-md"
       : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300"
       }`}
     >
      {chord}
     </button>
    ))}
   </div>

   {/* Display Grid */}
   <div className="mt-4 rounded-xl bg-neutral-50 p-3 font-mono text-xs dark:bg-neutral-950">
    <div className="flex justify-between">
     <span className="text-neutral-400">Voiced Notes:</span>
     <span className="font-bold text-indigo-500">{guitarNotes.join(" - ")}</span>
    </div>
   </div>

   {/* Trigger */}
   <button
    onClick={() => playGuitarNotes(guitarNotes, "1")}
    disabled={!isLoaded}
    className="mt-4 w-full cursor-pointer rounded-xl bg-neutral-900 py-3 font-semibold text-white shadow-lg transition-all hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
   >
    Strum {selectedChord}
   </button>
  </div>
 );
}
