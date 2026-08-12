"use client";

import ScalePractice from '@/guitar/components/scale-practice';

export default function ScalePracticePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-black mb-4">Scale Practice — Generate A4 Score</h1>
        <p className="text-slate-400 mb-6">Select a scale or provide custom notes, then generate a printable practice sheet with mixed quarter/eighth durations.</p>
        <ScalePractice />
      </div>
    </main>
  );
}
