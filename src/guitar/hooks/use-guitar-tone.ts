"use client";

import { useEffect, useRef, useState } from "react";
import * as Tone from "tone";



export function useGuitarTune() {
 const [isLoaded, setIsLoaded] = useState<boolean>(false);
 const samplerRef = useRef<Tone.Sampler | null>(null);

 useEffect(() => {
  // 1. Initialize Sampler mapping your public folder files
  const sampler = new Tone.Sampler({
   urls: {
    E2: "E2.mp3",
    A2: "A2.mp3",
    D3: "D3.mp3",
    G3: "G3.mp3",
    B3: "B3.mp3",
    E4: "E4.mp3",
   },
   // Next.js serves assets directly out of the public directory
   baseUrl: "/audio/samples/",

   // Fires when all MP3 files are successfully downloaded and decoded
   onload: () => {
    console.log("Sampler is fully loaded");
    setIsLoaded(true);
   },
  }).toDestination();

  samplerRef.current = sampler;

  // Cleanup node on component unmount
  return () => {
   if (samplerRef.current) {
    samplerRef.current.dispose();
   }
  };
 }, []);

 // 2. Wrap actions in audio-context start triggers
 const playGuitarNotes = async (notes: string[], duration: string = "2n") => {

  // Web Audio requires explicit user gesture confirmation
  await Tone.start();

  const now = Tone.now();

  if (!samplerRef.current || !isLoaded) {
   console.warn("Sampler is not fully loaded or initialized yet.");
   return;
  }

  // Trigger playback
  samplerRef.current.triggerAttackRelease(notes, duration, now + 0.1);
 };

 return {
  isLoaded,
  playGuitarNotes,
 };
}
