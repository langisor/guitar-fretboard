"use client";

import FretboardRender from "@/guitar/components/fretboard";

export default function FretboardPage() {
 return (
  <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 sm:p-6 md:p-12 selection:bg-amber-500 selection:text-slate-950">
   <div className="w-full max-w-5xl flex flex-col gap-8">

    <div className="flex flex-col gap-3">
     <div className="flex flex-col sm:flex-row sm:items-center gap-2">
      <span className="h-2 w-12 rounded-full bg-linear-to-r from-amber-500 to-emerald-500" />
      <span className="text-xs font-bold tracking-widest text-amber-500 uppercase font-mono">Interactive Sandbox</span>
     </div>
     <h1 className="text-3xl sm:text-4xl font-black bg-linear-to-r from-amber-400 via-emerald-400 to-indigo-500 bg-clip-text text-transparent tracking-tight">
      Interactive Guitar Fretboard
     </h1>
     <p className="text-slate-400 text-sm sm:text-base max-w-full sm:max-w-2xl font-medium leading-relaxed">
      Explore tunings, scale patterns, and chord voicings in real-time. Click on the frets (including Fret 0 / Open String) to toggle notes, visual highlight zones, and hear high-quality guitar samples.
     </p>
    </div>

    <div className="w-full rounded-3xl border border-slate-800/70 bg-slate-950/80 p-3 shadow-xl shadow-slate-950/10">
     <FretboardRender />
    </div>

   </div>
  </main>
 );
}