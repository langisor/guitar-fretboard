'use client';

import React, { useState, useEffect } from 'react';

import { useGuitarSampler } from '../hooks/use-guitar-sampler';
import { Note, Interval, Key } from 'tonal';
// --- Types & Interfaces ---
export interface FretboardProps {
 /** Standard tuning from highest to lowest string (e.g., ['E', 'B', 'G', 'D', 'A', 'E']) */
 initialTuning?: string[];
 /** Total number of frets to display (excluding the nut/open string) */
 fretCount?: number;
 /** Allow users to click and toggle notes on the fretboard */
 isEditable?: boolean;
 /** Optional callback to get the current state of active notes */
 onChange?: (activeNotes: ActiveNote[]) => void;
}

export interface ActiveNote {
 stringIndex: number;
 fretIndex: number;
}

// Standard 6-string guitar tuning (high to low)
const DEFAULT_TUNING = ['E', 'B', 'G', 'D', 'A', 'E'];

export default function FretboardRender({
 initialTuning = DEFAULT_TUNING,
 fretCount = 15,
 isEditable = true,
 onChange,
}: FretboardProps) {
 const [activeNotes, setActiveNotes] = useState<ActiveNote[]>([]);
 const { playNote } = useGuitarSampler();

 // Notify parent component when active notes change
 useEffect(() => {
  if (onChange) {
   onChange(activeNotes);
  }
 }, [activeNotes, onChange]);

 // Check if a specific fret on a string is active
 const isNoteActive = (stringIndex: number, fretIndex: number) => {
  return activeNotes.some(
   (note) => note.stringIndex === stringIndex && note.fretIndex === fretIndex
  );
 };

 // Toggle note selection
 const handleFretClick = (stringIndex: number, fretIndex: number) => {
  if (!isEditable) return;

  setActiveNotes((prev) => {
   const exists = isNoteActive(stringIndex, fretIndex);
   if (exists) {
    return prev.filter(
     (note) => !(note.stringIndex === stringIndex && note.fretIndex === fretIndex)
    );
   } else {
    // play the note
    const openStringNote = initialTuning[stringIndex];
    const noteName = Note.transpose(openStringNote, Interval.fromSemitones(fretIndex));
    playNote(`${noteName}${4}`);
    return [...prev, { stringIndex, fretIndex }];
   }
  });
 };

 // Standard fret markers (dots) for a guitar
 const hasMarker = (fret: number) => [3, 5, 7, 9, 12, 15, 17, 19, 21, 24].includes(fret);
 const isDoubleMarker = (fret: number) => [12, 24].includes(fret);

 return (
  <div className="w-full bg-slate-900 p-4 rounded-xl shadow-2xl text-slate-100 select-none">
   {/* Scroll container for smaller mobile screens */}
   <div className="w-full overflow-x-auto scrollbar-thin scrollbar-thumb-slate-700">
    <div className="min-w-[768px] md:min-w-full relative flex flex-col my-6">

     {/* Fretboard Body */}
     <div className="relative border-l-8 border-amber-800 bg-amber-950/20 rounded-r border-r border-y">

      {/* Render Strings */}
      {initialTuning.map((tuningNote, stringIdx) => (
       <div
        key={`string-${stringIdx}`}
        className="relative flex items-center h-12 md:h-14 border-b border-slate-800/55 last:border-b-0"
       >
        {/* Visual String Line: 
                    Tailwind v4 allows dynamic mathematical calculation directly within brackets
                    using `h-[calc(...)]` or standard CSS attributes via `[height:calc(...)]` */}
        <div
         className="absolute left-0 right-0 pointer-events-none bg-linear-to-b from-slate-300 to-slate-500 shadow-sm opacity-80 h-[calc(1px+var(--str-thick))] [--str-thick:calc(var(--str-idx)*0.4px)]"
         style={{ '--str-idx': stringIdx } as React.CSSProperties}
        />

        {/* Open String / Tuning Label */}
        <div className="absolute -left-12 w-10 flex justify-center items-center font-bold text-amber-400">
         {tuningNote}
        </div>

        {/* Frets for this specific string */}
        {Array.from({ length: fretCount + 1 }).map((_, fretIdx) => {
         // Fret 0 is the open string space
         if (fretIdx === 0) return null;

         const active = isNoteActive(stringIdx, fretIdx);

         return (
          <button
           key={`fret-${stringIdx}-${fretIdx}`}
           disabled={!isEditable}
           onClick={() => handleFretClick(stringIdx, fretIdx)}
           className={`flex-1 h-full relative flex items-center justify-center border-r border-slate-400/60 focus:outline-none group transition-all
                        ${isEditable ? 'cursor-pointer hover:bg-slate-700/20' : 'cursor-default'}
                      `}
          >
           {/* Active Note Indicator / Hover State */}
           <span
            className={`w-6 h-6 md:w-7 md:h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all z-10
                          ${active
              ? 'bg-emerald-500 text-slate-900 scale-100 shadow-md shadow-emerald-500/50'
              : 'scale-0 group-hover:scale-75 group-hover:bg-slate-500/40 text-transparent'
             }
                        `}
           >
            {active && '✓'}
           </span>
          </button>
         );
        })}
       </div>
      ))}

      {/* Background Fret Markers (Dots) */}
      <div className="absolute inset-0 pointer-events-none flex">
       {Array.from({ length: fretCount + 1 }).map((_, fretIdx) => {
        if (fretIdx === 0) return null;
        return (
         <div key={`marker-lane-${fretIdx}`} className="flex-1 flex flex-col justify-center items-center">
          {hasMarker(fretIdx) && (
           <div className="flex flex-col gap-8 justify-center h-full opacity-30">
            <span className="w-2.5 h-2.5 bg-slate-300 rounded-full" />
            {isDoubleMarker(fretIdx) && <span className="w-2.5 h-2.5 bg-slate-300 rounded-full" />}
           </div>
          )}
         </div>
        );
       })}
      </div>

     </div>

     {/* Fret Numbers (Bottom Label) */}
     <div className="flex mt-2 text-xs md:text-sm font-semibold text-slate-400">
      {Array.from({ length: fretCount + 1 }).map((_, fretIdx) => {
       if (fretIdx === 0) return null;
       return (
        <div key={`fret-num-${fretIdx}`} className="flex-1 text-center">
         {fretIdx}
        </div>
       );
      })}
     </div>

    </div>
   </div>
  </div>
 );
}