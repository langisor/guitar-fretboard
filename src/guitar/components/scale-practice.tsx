'use client';

import React, { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Scale, Note } from 'tonal';
import 'riffscore/styles.css';

// Dynamic import of RiffScore to load only on client
const RiffScore = dynamic(() => import('riffscore').then((m) => m.RiffScore), { ssr: false });

const SCALE_PRESETS = [
  { name: 'C Major', value: 'C major' },
  { name: 'G Major', value: 'G major' },
  { name: 'D Major', value: 'D major' },
  { name: 'A Major', value: 'A major' },
  { name: 'E Major', value: 'E major' },
  { name: 'A Minor', value: 'A minor' },
  { name: 'E Minor', value: 'E minor' },
  { name: 'D Minor', value: 'D minor' },
];

// Durations mapping for API
const DURATION_NAME: Record<number, string> = {
  1: 'quarter',
  0.5: 'eighth',
};

function randomChoice<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Fill a measures * 4 (quarter beats) with random quarter/eighth durations
function generateDurationsForBeats(totalBeats: number) {
  const res: number[] = [];
  let remaining = totalBeats;
  while (remaining > 0.0001) {
    const choice = Math.random() < 0.6 ? 1 : 0.5; // bias to quarter
    if (choice > remaining) {
      // If remaining is 0.5, force eighth
      if (remaining >= 0.5) {
        res.push(0.5);
        remaining -= 0.5;
      } else {
        // should not happen, but break to avoid infinite
        break;
      }
    } else {
      res.push(choice);
      remaining -= choice;
    }
  }
  return res;
}

export default function ScalePractice() {
  const [selectedScale, setSelectedScale] = useState<string>('C major');
  const [customNotes, setCustomNotes] = useState<string>('');
  const [measureCount, setMeasureCount] = useState<number>(8);
  const [editorId, setEditorId] = useState<string>(() => `scale-practice-${Date.now()}`);
  const [generating, setGenerating] = useState(false);

  const allowedNotes = useMemo(() => {
    if (customNotes.trim()) {
      // parse comma separated like C4,D4,E4
      return customNotes.split(',').map((s) => s.trim()).filter(Boolean);
    }
    if (!selectedScale) return [];
    const s = Scale.get(selectedScale);
    if (s.empty) return [];
    // map scale pcs to octave range 4-5
    const pcs = s.notes;
    const notes: string[] = [];
    pcs.forEach((pc) => {
      notes.push(`${pc}4`);
      notes.push(`${pc}5`);
    });
    return notes;
  }, [selectedScale, customNotes]);

  const totalBeats = measureCount * 4;

  const handleGenerate = async () => {
    if (allowedNotes.length === 0) {
      alert('Please select a scale or provide custom notes (e.g., C4,D4,E4)');
      return;
    }

    setGenerating(true);

    // generate durations and notes sequence
    const durations = generateDurationsForBeats(totalBeats);
    const sequence = durations.map((d) => ({ duration: d, pitch: randomChoice(allowedNotes) }));

    // bump editorId to force a fresh RiffScore instance
    const id = `scale-practice-${Date.now()}`;
    setEditorId(id);

    // wait a moment for the RiffScore component to mount
    setTimeout(() => {
      try {
        const win = window as any;
        const api = win?.riffScore?.get?.(id);
        if (!api) {
          // API not ready yet; try again shortly
          setTimeout(() => {
            const api2 = (window as any)?.riffScore?.get?.(id);
            if (api2) {
              populateApi(api2, sequence);
            } else {
              console.warn('RiffScore API not available');
              alert('RiffScore did not initialize yet. Try again in a moment.');
            }
            setGenerating(false);
          }, 600);
        } else {
          populateApi(api, sequence);
          setGenerating(false);
        }
      } catch (err) {
        console.error(err);
        alert('Failed to generate score programmatically. Check console.');
        setGenerating(false);
      }
    }, 400);
  };

  function populateApi(api: any, sequence: { duration: number; pitch: string }[]) {
    try {
      // configure page layout and begin adding notes sequentially
      api.setLayoutConfig?.({
        viewMode: 'page',
        pageSize: 'a4',
        margins: 'narrow',
        systemSpacing: 'compact',
      });
      api.setViewMode?.('page');
      api.select(0);

      sequence.forEach((evt) => {
        const durName = DURATION_NAME[evt.duration as number] || 'quarter';
        api.addNote(evt.pitch, durName);
      });

      // switch to read-only / hide toolbar for printing
      if (typeof api.setLayoutConfig === 'function') {
        api.setLayoutConfig({ viewMode: 'page' });
      }
      api.setViewMode?.('page');

      // allow small visual settle before invoking page view if available
      setTimeout(() => {
        try {
          api.setViewMode?.('page');
        } catch (e) {
          // ignore
        }
      }, 300);
    } catch (e) {
      console.error('populateApi error', e);
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-4 bg-slate-900 rounded-xl border border-slate-800 text-slate-100">
      <div className="grid gap-4 md:grid-cols-[minmax(240px,280px)_1fr] md:items-end">
        <div className="space-y-4">
          <div className="grid gap-2">
            <label className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Select Scale</label>
            <select
              value={selectedScale}
              onChange={(e) => {
                setSelectedScale(e.target.value);
                setCustomNotes('');
              }}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-amber-500"
            >
              {SCALE_PRESETS.map((p) => (
                <option key={p.value} value={p.value}>{p.name}</option>
              ))}
            </select>
          </div>

          <div className="grid gap-2">
            <label className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Or custom notes</label>
            <input
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder="C4,D4,E4"
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-amber-500"
            />
            <p className="text-xs text-slate-500">Enter a comma-separated list of pitches to use instead of the selected scale.</p>
          </div>

          <div className="grid gap-2">
            <label className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Measures</label>
            <input
              type="number"
              min={1}
              max={32}
              value={measureCount}
              onChange={(e) => setMeasureCount(Number(e.target.value) || 1)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-amber-500"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={generating}
            className="inline-flex w-full items-center justify-center rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {generating ? 'Generating…' : 'Generate A4 Score'}
          </button>
        </div>

        <div className="rounded-3xl border border-slate-800/70 bg-slate-950/70 p-3 shadow-xl shadow-slate-950/20">
          <div className="mb-3 flex items-center justify-between gap-3 rounded-2xl border border-slate-800/60 bg-slate-900 px-3 py-2 text-sm text-slate-300">
            <span className="font-semibold">Preview</span>
            <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-400">{measureCount} measures</span>
          </div>
          <div className="min-h-[320px] rounded-2xl bg-slate-950/80 p-2">
            <RiffScore
              id={editorId}
              config={
                {
                  score: {
                    staff: 'treble',
                    measureCount,
                    keySignature: selectedScale ? selectedScale.split(' ')[0] : undefined,
                    layout: {
                      viewMode: 'page',
                      pageSize: 'a4',
                      margins: 'narrow',
                      systemSpacing: 'compact',
                      staffSize: 100,
                    },
                  },
                  ui: { showToolbar: true },
                  interaction: { isEnabled: true, enableKeyboard: true, enablePlayback: true },
                } as any
              }
            />
          </div>
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-400 max-w-3xl leading-relaxed">
        Tip: After generation, use the browser print dialog (<span className="font-semibold">Cmd/Ctrl+P</span>) to export to A4 or PDF. RiffScore also supports MusicXML/JSON export from the toolbar.
      </p>
    </div>
  );
}
