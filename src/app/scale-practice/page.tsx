"use client";

import ScalePractice from '@/guitar/components/scale-practice';

export default function ScalePracticePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto w-full max-w-5xl">
        <h1 className="text-3xl sm:text-4xl font-black mb-3 tracking-tight">Scale Practice</h1>
        <p className="text-slate-400 mb-6 max-w-full sm:max-w-3xl leading-relaxed text-sm sm:text-base">
          Choose a scale preset or enter custom pitches, then generate a printable A4 practice score with mixed quarter and eighth durations.
        </p>
        <ScalePractice />
      </div>
    </main>
  );
}
