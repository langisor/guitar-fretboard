'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useGuitarSampler } from '../hooks/use-guitar-sampler';
import { Note, Interval, Scale, Chord } from 'tonal';
import { Play, Trash2, Loader2, Music } from 'lucide-react';

// --- Types & Interfaces ---
export interface ActiveNote {
 stringIndex: number;
 fretIndex: number;
}

export interface FretboardProps {
 /** Standard tuning from highest to lowest string (e.g., ['E4', 'B3', 'G3', 'D3', 'A2', 'E2']) */
 initialTuning?: string[];
 /** Total number of frets to display (excluding the nut/open string) */
 fretCount?: number;
 /** Allow users to click and toggle notes on the fretboard */
 isEditable?: boolean;
 /** Optional callback to get the current state of active notes */
 onChange?: (activeNotes: ActiveNote[]) => void;
}

// Standard 6-string guitar tuning (high to low) with correct octaves
const DEFAULT_TUNING = ['E4', 'B3', 'G3', 'D3', 'A2', 'E2'];

// Presets for Tuning
const TUNING_PRESETS = [
 { name: 'Standard (E A D G B E)', value: 'standard' },
 { name: 'Drop D (D A D G B E)', value: 'drop-d' },
 { name: 'DADGAD', value: 'dadgad' },
 { name: 'Open G (D G D G B D)', value: 'open-g' },
 { name: 'Half-Step Down (Eb Bb Gb Db Ab Eb)', value: 'half-step-down' },
];

const TUNING_VALUES: Record<string, string[]> = {
 'standard': ['E4', 'B3', 'G3', 'D3', 'A2', 'E2'],
 'drop-d': ['E4', 'B3', 'G3', 'D3', 'A2', 'D2'],
 'dadgad': ['D4', 'A3', 'G3', 'D3', 'A2', 'D2'],
 'open-g': ['D4', 'B3', 'G3', 'D3', 'G2', 'D2'],
 'half-step-down': ['Eb4', 'Bb3', 'Gb3', 'Db3', 'Ab2', 'Eb2'],
};

// Presets for Scales
const SCALE_PRESETS = [
 { name: 'None (Free Play)', value: '' },
 { name: 'C Major', value: 'C major' },
 { name: 'G Major', value: 'G major' },
 { name: 'D Major', value: 'D major' },
 { name: 'A Major', value: 'A major' },
 { name: 'E Major', value: 'E major' },
 { name: 'F Major', value: 'F major' },
 { name: 'A Minor', value: 'A minor' },
 { name: 'E Minor', value: 'E minor' },
 { name: 'D Minor', value: 'D minor' },
 { name: 'B Minor', value: 'B minor' },
 { name: 'C Major Pentatonic', value: 'C major pentatonic' },
 { name: 'A Minor Pentatonic', value: 'A minor pentatonic' },
 { name: 'C Blues', value: 'C blues' },
 { name: 'A Blues', value: 'A blues' },
];

// Presets for Chords
const CHORD_PRESETS = [
 { name: 'None (Free Play)', value: '' },
 { name: 'C Major', value: 'C' },
 { name: 'C Maj7', value: 'Cmaj7' },
 { name: 'C Min', value: 'Cm' },
 { name: 'C Min7', value: 'Cm7' },
 { name: 'G Major', value: 'G' },
 { name: 'G Maj7', value: 'Gmaj7' },
 { name: 'D Major', value: 'D' },
 { name: 'D 7th', value: 'D7' },
 { name: 'A Minor', value: 'Am' },
 { name: 'A Min7', value: 'Am7' },
 { name: 'E Minor', value: 'Em' },
 { name: 'E Min7', value: 'Em7' },
 { name: 'F Major', value: 'F' },
];

const normalizeTuning = (tuningArr: string[]): string[] => {
 const defaultOctaves = [4, 3, 3, 3, 2, 2];
 return tuningArr.map((note, idx) => {
  const parsed = Note.get(note);
  if (parsed.empty) return note;
  if (parsed.oct === undefined) {
   const defaultOct = defaultOctaves[idx] !== undefined ? defaultOctaves[idx] : 3;
   return `${parsed.pc}${defaultOct}`;
  }
  return note;
 });
};

export default function FretboardRender({
 initialTuning = DEFAULT_TUNING,
 fretCount = 15,
 isEditable = true,
 onChange,
}: FretboardProps) {
 const [activeNotes, setActiveNotes] = useState<ActiveNote[]>([]);
 const [tuningPreset, setTuningPreset] = useState<string>('standard');
 const [tuning, setTuning] = useState<string[]>(() => normalizeTuning(initialTuning));
 const [selectedScale, setSelectedScale] = useState<string>('');
 const [selectedChord, setSelectedChord] = useState<string>('');

 // Adjust state during render if initialTuning prop changes
 const [prevInitialTuning, setPrevInitialTuning] = useState(initialTuning);
 if (initialTuning !== prevInitialTuning) {
  setPrevInitialTuning(initialTuning);
  setTuning(normalizeTuning(initialTuning));
 }

 const { playNote, loadingState } = useGuitarSampler();

 // Handle Preset Tuning changes
 const handleTuningPresetChange = (preset: string) => {
  setTuningPreset(preset);
  if (TUNING_VALUES[preset]) {
   setTuning(TUNING_VALUES[preset]);
   setActiveNotes([]); // clear active notes as position pitches change
  }
 };

 // Notify parent component when active notes change
 useEffect(() => {
  if (onChange) {
   onChange(activeNotes);
  }
 }, [activeNotes, onChange]);

 // Memoize scale notes using tonal
 const scaleNotes = useMemo(() => {
  if (!selectedScale) return [];
  const s = Scale.get(selectedScale);
  return s.empty ? [] : s.notes;
 }, [selectedScale]);

 const scaleTonic = useMemo(() => {
  if (!selectedScale) return null;
  const s = Scale.get(selectedScale);
  return s.empty ? null : s.tonic;
 }, [selectedScale]);

 // Memoize chord notes using tonal
 const chordNotes = useMemo(() => {
  if (!selectedChord) return [];
  const c = Chord.get(selectedChord);
  return c.empty ? [] : c.notes;
 }, [selectedChord]);

 const chordTonic = useMemo(() => {
  if (!selectedChord) return null;
  const c = Chord.get(selectedChord);
  return c.empty ? null : c.tonic;
 }, [selectedChord]);

 // Combine highlighted notes from scale and chord
 const highlightedNotes = useMemo(() => {
  const notesSet = new Set<string>();
  scaleNotes.forEach((n) => notesSet.add(n));
  chordNotes.forEach((n) => notesSet.add(n));
  return Array.from(notesSet);
 }, [scaleNotes, chordNotes]);

 // Helper to check if note falls in the highlighted notes list by comparing Chroma
 const isNoteHighlighted = useCallback((noteName: string) => {
  const chroma = Note.get(noteName).chroma;
  if (chroma === undefined) return false;
  return highlightedNotes.some((hn) => Note.get(hn).chroma === chroma);
 }, [highlightedNotes]);

 // Helper to check if note is the root/tonic of the active scale or chord
 const isRootNote = useCallback((noteName: string) => {
  const chroma = Note.get(noteName).chroma;
  if (chroma === undefined) return false;
  
  if (scaleTonic) {
   const scaleTonicChroma = Note.get(scaleTonic).chroma;
   if (chroma === scaleTonicChroma) return true;
  }
  if (chordTonic) {
   const chordTonicChroma = Note.get(chordTonic).chroma;
   if (chroma === chordTonicChroma) return true;
  }
  return false;
 }, [scaleTonic, chordTonic]);

 // Helper to convert flat notes to their enharmonic sharp equivalent for playing
 const getPlayableNoteName = useCallback((noteName: string) => {
  const noteObj = Note.get(noteName);
  if (noteObj.empty) return noteName;
  if (noteObj.acc === 'b') {
   return Note.enharmonic(noteName);
  }
  return noteName;
 }, []);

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
    const openStringNote = tuning[stringIndex];
    const noteName = Note.transpose(openStringNote, Interval.fromSemitones(fretIndex));
    const playableNote = getPlayableNoteName(noteName);
    playNote(playableNote);
    
    // Guitar rule: only one active note per string at a time
    const otherStringsActive = prev.filter((note) => note.stringIndex !== stringIndex);
    return [...otherStringsActive, { stringIndex, fretIndex }];
   }
  });
 };

 // Strum all active notes from lowest pitch (string 5) to highest pitch (string 0)
 const handleStrum = () => {
  const sortedNotes = [...activeNotes].sort((a, b) => b.stringIndex - a.stringIndex);
  sortedNotes.forEach((active, index) => {
   const openStringNote = tuning[active.stringIndex];
   const noteName = Note.transpose(openStringNote, Interval.fromSemitones(active.fretIndex));
   const playableNote = getPlayableNoteName(noteName);
   setTimeout(() => {
    playNote(playableNote);
   }, index * 80);
  });
 };

 // Standard fret markers (dots) for a guitar
 const hasMarker = (fret: number) => [3, 5, 7, 9, 12, 15, 17, 19, 21, 24].includes(fret);
 const isDoubleMarker = (fret: number) => [12, 24].includes(fret);

 return (
  <div className="w-full bg-slate-900 p-6 rounded-2xl shadow-2xl text-slate-100 select-none border border-slate-800">
   
   {/* Interactive Controls Panel */}
   <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-slate-950/40 rounded-xl border border-slate-800/60">
    {/* Tuning Selector */}
    <div className="flex flex-col gap-1.5">
     <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tuning</label>
     <select
      value={tuningPreset}
      onChange={(e) => handleTuningPresetChange(e.target.value)}
      className="bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-amber-400 focus:outline-none focus:border-amber-500 cursor-pointer"
     >
      {TUNING_PRESETS.map((preset) => (
       <option key={preset.value} value={preset.value} className="bg-slate-900 text-slate-100">
        {preset.name}
       </option>
      ))}
     </select>
    </div>

    {/* Scale Selector */}
    <div className="flex flex-col gap-1.5">
     <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-sans">Highlight Scale</label>
     <select
      value={selectedScale}
      onChange={(e) => {
       setSelectedScale(e.target.value);
       setSelectedChord(''); // Mutually exclusive highlighting for clean UI
      }}
      className="bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-emerald-400 focus:outline-none focus:border-emerald-500 cursor-pointer"
     >
      {SCALE_PRESETS.map((preset) => (
       <option key={preset.value} value={preset.value} className="bg-slate-900 text-slate-100">
        {preset.name}
       </option>
      ))}
     </select>
    </div>

    {/* Chord Selector */}
    <div className="flex flex-col gap-1.5">
     <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Highlight Chord</label>
     <select
      value={selectedChord}
      onChange={(e) => {
       setSelectedChord(e.target.value);
       setSelectedScale(''); // Mutually exclusive highlighting for clean UI
      }}
      className="bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-2 text-sm text-indigo-400 focus:outline-none focus:border-indigo-500 cursor-pointer"
     >
      {CHORD_PRESETS.map((preset) => (
       <option key={preset.value} value={preset.value} className="bg-slate-900 text-slate-100">
        {preset.name}
       </option>
      ))}
     </select>
    </div>

    {/* Actions */}
    <div className="flex items-end gap-2.5">
     <button
      onClick={handleStrum}
      disabled={activeNotes.length === 0}
      className="flex-1 bg-amber-600 hover:bg-amber-50 text-slate-950 font-bold py-2 px-3 rounded-lg text-sm transition-all duration-200 flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-amber-600/20 active:scale-95"
     >
      <Play size={15} fill="currentColor" />
      Strum
     </button>

     <button
      onClick={() => setActiveNotes([])}
      disabled={activeNotes.length === 0}
      className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-2 px-3 rounded-lg text-sm transition-all duration-200 flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 border border-slate-700"
      title="Clear Active Notes"
     >
      <Trash2 size={15} />
      Clear
     </button>

     {/* Loading State Spinner */}
     {loadingState === 'loading' && (
      <div className="flex items-center justify-center px-2 text-amber-500 animate-spin" title="Loading audio samples...">
       <Loader2 size={20} />
      </div>
     )}
    </div>
   </div>

   {/* Scroll container for smaller screens */}
   <div className="w-full overflow-x-auto scrollbar-thin scrollbar-thumb-slate-700">
    <div className="min-w-[850px] md:min-w-full relative flex flex-col my-4">

     {/* Fretboard Body */}
     <div className="relative bg-amber-950/15 rounded-xl border border-slate-700/60 overflow-hidden shadow-inner">
      
      {/* Render Strings */}
      {tuning.map((tuningNote, stringIdx) => {
       const openNoteObj = Note.get(tuningNote);
       const displayTuningNote = !openNoteObj.empty ? openNoteObj.pc : tuningNote;
       
       return (
        <div
         key={`string-${stringIdx}`}
         className="relative flex items-center h-12 md:h-14 border-b border-slate-800/80 last:border-b-0"
        >
         {/* Visual String Line: 
             Thicker strings are at the bottom (higher indices) */}
         <div
          className="absolute left-0 right-0 pointer-events-none bg-linear-to-b from-slate-300 via-slate-400 to-slate-500 shadow-sm opacity-80 h-[calc(1.5px+var(--str-thick))] [--str-thick:calc(var(--str-idx)*0.4px)]"
          style={{ '--str-idx': stringIdx } as React.CSSProperties}
         />

         {/* Tuning Label Indicator (Faint background guide) */}
         <div className="absolute -left-16 w-14 flex justify-end pr-3 items-center font-bold text-amber-400/70 text-xs md:text-sm font-mono pointer-events-none select-none">
          {displayTuningNote}
         </div>

         {/* Frets loop (Fret 0 to fretCount) */}
         {Array.from({ length: fretCount + 1 }).map((_, fretIdx) => {
          const active = isNoteActive(stringIdx, fretIdx);
          
          const openStringNote = tuning[stringIdx];
          const noteName = Note.transpose(openStringNote, Interval.fromSemitones(fretIdx));
          const pitchClass = Note.get(noteName).pc;
          
          const highlighted = isNoteHighlighted(noteName);
          const root = isRootNote(noteName);

          // Render Fret 0 (Open String) differently as a column before the nut
          if (fretIdx === 0) {
           return (
            <button
             key={`fret-${stringIdx}-${fretIdx}`}
             disabled={!isEditable}
             onClick={() => handleFretClick(stringIdx, fretIdx)}
             aria-pressed={active}
             title={`${noteName}${fretIdx === 0 ? ' (open)' : ` — fret ${fretIdx}`}`}
             className={`w-14 min-w-14 h-full relative flex items-center justify-center border-r-4 border-amber-700/80 bg-slate-950/50 focus:outline-none group transition-all duration-150
                         ${isEditable ? 'cursor-pointer hover:bg-slate-800/40' : 'cursor-default'}
                       `}
            >
             {/* Open String Active Indicator */}
             <span
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-transform transition-opacity z-10 duration-200 border-2
                          ${active
                ? root
                  ? 'bg-amber-500 border-amber-300 text-slate-950 scale-100 shadow-md shadow-amber-500/50 opacity-100'
                  : 'bg-emerald-500 border-emerald-300 text-slate-950 scale-100 shadow-md shadow-emerald-500/50 opacity-100'
                : highlighted
                  ? root
                    ? 'scale-90 bg-amber-500/20 text-amber-400 border-amber-500/50 opacity-90'
                    : 'scale-90 bg-emerald-500/10 text-emerald-400/90 border-emerald-500/30 opacity-90'
                  : 'scale-75 group-hover:scale-90 group-hover:opacity-100 opacity-0 bg-transparent text-slate-300 border-slate-400/40'
               }
                         `}
              aria-hidden="true"
             >
              <span className="pointer-events-none select-none">
               {(active || highlighted)
                ? pitchClass
                : <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-xs">{pitchClass}</span>
               }
              </span>
             </span>
             
             {/* Small badge to denote open string status when not active */}
             {!active && !highlighted && (
              <span className="absolute top-1 text-[8px] font-mono text-slate-500 group-hover:opacity-100 opacity-60">0</span>
             )}
            </button>
           );
          }

          // Render Frets 1 to N
          return (
           <button
            key={`fret-${stringIdx}-${fretIdx}`}
            disabled={!isEditable}
            onClick={() => handleFretClick(stringIdx, fretIdx)}
            aria-pressed={active}
            title={`${noteName} — fret ${fretIdx}`}
            className={`flex-1 h-full relative flex items-center justify-center border-r border-slate-700/50 focus:outline-none group transition-all duration-150
                        ${isEditable ? 'cursor-pointer hover:bg-slate-800/20' : 'cursor-default'}
                      `}
           >
            {/* Active / Highlight Circle */}
            <span
             className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-transform transition-opacity z-10 duration-200 border-2
                         ${active
               ? root
                 ? 'bg-amber-500 border-amber-300 text-slate-950 scale-100 shadow-md shadow-amber-500/50 opacity-100'
                 : 'bg-emerald-500 border-emerald-300 text-slate-950 scale-100 shadow-md shadow-emerald-500/50 opacity-100'
               : highlighted
                 ? root
                   ? 'scale-90 bg-amber-500/20 text-amber-400 border-amber-500/50 opacity-90'
                   : 'scale-90 bg-emerald-500/10 text-emerald-400/90 border-emerald-500/30 opacity-90'
                 : 'scale-75 group-hover:scale-90 group-hover:opacity-100 opacity-0 bg-transparent text-slate-300 border-slate-400/40'
              }
                        `}
             aria-hidden="true"
            >
             <span className="pointer-events-none select-none">
              {(active || highlighted)
               ? pitchClass
               : <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-xs">{pitchClass}</span>
              }
             </span>
            </span>
           </button>
          );
         })}
        </div>
       );
      })}

      {/* Background Fret Markers (Dots) */}
      <div className="absolute inset-0 pointer-events-none flex">
       {Array.from({ length: fretCount + 1 }).map((_, fretIdx) => {
        if (fretIdx === 0) {
         // Nut marker space
          return (
           <div key={`marker-lane-${fretIdx}`} className="w-14 min-w-14" />
          );
        }
        return (
         <div key={`marker-lane-${fretIdx}`} className="flex-1 flex flex-col justify-center items-center">
          {hasMarker(fretIdx) && (
           <div className="flex flex-col gap-6 justify-center h-full opacity-15">
            <span className="w-3.5 h-3.5 bg-slate-300 rounded-full shadow-inner" />
            {isDoubleMarker(fretIdx) && <span className="w-3.5 h-3.5 bg-slate-300 rounded-full shadow-inner" />}
           </div>
          )}
         </div>
        );
       })}
      </div>

     </div>

     {/* Fret Numbers (Bottom Label) */}
     <div className="flex mt-2 text-xs md:text-sm font-bold text-slate-500 font-mono">
      {Array.from({ length: fretCount + 1 }).map((_, fretIdx) => {
       if (fretIdx === 0) {
         return (
          <div key={`fret-num-${fretIdx}`} className="w-14 min-w-14 text-center text-amber-600 uppercase tracking-wider text-[10px]">
           Open
          </div>
         );
       }
       return (
        <div key={`fret-num-${fretIdx}`} className="flex-1 text-center">
         {fretIdx}
        </div>
       );
      })}
     </div>

    </div>
   </div>

   {/* Legend / Info Footer */}
   {(selectedScale || selectedChord) && (
    <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-slate-400 bg-slate-950/20 p-3 rounded-lg border border-slate-800/40">
     <div className="flex items-center gap-1.5">
      <span className="w-2.5 h-2.5 rounded-full bg-amber-500 border border-amber-300" />
      <span>Root Note ({scaleTonic || chordTonic})</span>
     </div>
     <div className="flex items-center gap-1.5">
      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-emerald-300" />
      <span>Scale/Chord Note</span>
     </div>
     {selectedScale && (
      <div className="flex items-center gap-1">
       <Music size={12} className="text-emerald-400" />
       <span>Notes in {selectedScale}: <span className="text-slate-200 font-mono font-bold ml-1">{scaleNotes.join(', ')}</span></span>
      </div>
     )}
     {selectedChord && (
      <div className="flex items-center gap-1">
       <Music size={12} className="text-indigo-400" />
       <span>Notes in {selectedChord}: <span className="text-slate-200 font-mono font-bold ml-1">{chordNotes.join(', ')}</span></span>
      </div>
     )}
    </div>
   )}
  </div>
 );
}