"use client";

import FretboardRender from "@/guitar/components/fretboard";

export default function FretboardPage() {
 return (
  <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 md:p-12 lg:p-20 selection:bg-amber-500 selection:text-slate-950">
   <div className="w-full max-w-6xl flex flex-col gap-8">
    
    <div className="flex flex-col gap-3">
     <div className="flex items-center gap-2">
      <span className="h-2 w-12 rounded-full bg-gradient-to-r from-amber-500 to-emerald-500" />
      <span className="text-xs font-bold tracking-widest text-amber-500 uppercase font-mono">Interactive Sandbox</span>
     </div>
     <h1 className="text-3xl md:text-5xl font-black bg-gradient-to-r from-amber-400 via-emerald-400 to-indigo-500 bg-clip-text text-transparent tracking-tight">
      Interactive Guitar Fretboard
     </h1>
     <p className="text-slate-400 text-sm md:text-base max-w-2xl font-medium leading-relaxed">
      Explore tunings, scale patterns, and chord voicings in real-time. Click on the frets (including Fret 0 / Open String) to toggle notes, visual highlight zones, and hear high-quality guitar samples.
     </p>
    </div>
    
    <div className="w-full">
     <FretboardRender />
    </div>

   </div>
  </main>
 );
}