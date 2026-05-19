// hooks/useGuitarSampler.ts
"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import {
  SAMPLE_KEYS,
  samplePath,
  findNearestSample,
  noodlerNoteToMidi,
  type SampleKey,
} from "@/guitar/lib/guitar-samples";

type LoadingState = "idle" | "loading" | "ready" | "error";

export function useGuitarSampler() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const buffersRef = useRef<Map<SampleKey, AudioBuffer>>(new Map());
  const activeNodesRef = useRef<Map<string, AudioBufferSourceNode>>(new Map());
  const [loadingState, setLoadingState] = useState<LoadingState>("idle");

  useEffect(() => {
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;
    setLoadingState("loading");

    const loadAll = async () => {
      try {
        await Promise.all(
          SAMPLE_KEYS.map(async (key) => {
            const res = await fetch(samplePath(key));
            if (!res.ok) throw new Error(`Failed to load: ${key}`);
            const arrayBuffer = await res.arrayBuffer();
            const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
            buffersRef.current.set(key, audioBuffer);
          })
        );
        setLoadingState("ready");
      } catch (err) {
        console.error("Sample loading failed:", err);
        setLoadingState("error");
      }
    };

    loadAll();

    return () => {
      ctx.close();
    };
  }, []);

  /**
   * تشغيل نوتة بصيغة noodler: "A4", "C#3", ...
   */
  const playNote = useCallback((fullNoteName: string) => {
    const ctx = audioCtxRef.current;
    if (!ctx || buffersRef.current.size === 0) return;

    // تفعيل الـ AudioContext عند أول تفاعل
    if (ctx.state === "suspended") ctx.resume();

    const targetMidi = noodlerNoteToMidi(fullNoteName);
    if (targetMidi < 0) return;

    const { key, detuneCents } = findNearestSample(targetMidi);
    const buffer = buffersRef.current.get(key);
    if (!buffer) return;

    // أوقف النوت إذا كانت شغالة
    stopNote(fullNoteName);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.detune.value = detuneCents; // pitch shifting
    source.connect(ctx.destination);
    source.start();

    source.onended = () => activeNodesRef.current.delete(fullNoteName);
    activeNodesRef.current.set(fullNoteName, source);
  }, []);

  const stopNote = useCallback((fullNoteName: string) => {
    const node = activeNodesRef.current.get(fullNoteName);
    if (node) {
      try { node.stop(); } catch {}
      activeNodesRef.current.delete(fullNoteName);
    }
  }, []);

  const stopAll = useCallback(() => {
    for (const [name, node] of activeNodesRef.current) {
      try { node.stop(); } catch {}
    }
    activeNodesRef.current.clear();
  }, []);

  return { playNote, stopNote, stopAll, loadingState };
}