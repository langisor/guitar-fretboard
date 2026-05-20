"use client";

'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Analyser, Meter, UserMedia, context, start } from 'tone';
import { PitchDetector } from 'pitchy';
import { getClosestNote, hzToCents } from '@/tuner/lib/pitch';
import { modes, type Mode, type Note } from '@/tuner/lib/modes';

const minVolume = -48;
const maxVolume = -12;
const deviation = 1;

export function useTuner(initialMode: Mode = 'chromatic') {
 const requestId = useRef<number>(0);
 const [mode, setMode] = useState<Mode>(initialMode);
 const [pitch, setPitch] = useState<null | number>(null);
 const [note, setNote] = useState<Note | null>(null);
 const [isListening, setIsListening] = useState(false);
 const [isCapturing, setIsCapturing] = useState(false);
 const [volume, setVolume] = useState(0);
 const [isInTune, setIsInTune] = useState(false);
 const [device, setDevice] = useState<string | undefined>();
 const tuning = modes[mode];

 const detectPitch = useCallback(async () => {
  await start();
  const analyser = new Analyser('waveform', 2048);
  const meter = new Meter();
  const microphone = await new UserMedia()
   .connect(analyser)
   .connect(meter)
   .open();
  const devices = await navigator.mediaDevices.enumerateDevices();
  const deviceName = devices.find(
   (device) => device.deviceId === microphone.deviceId,
  )?.label;

  setDevice(deviceName);

  const getPitch = () => {
   const dataArray = analyser.getValue() as Float32Array;
   const frequency = PitchDetector.forFloat32Array(analyser.size);
   const [pitch, clarity] = frequency.findPitch(
    dataArray,
    context.sampleRate,
   );
   const volumeDb = meter.getValue() as number;
   const inputVolume = Math.min(
    100,
    Math.max(0, ((volumeDb - minVolume) / (maxVolume - minVolume)) * 100),
   );

   setVolume(inputVolume);

   const isCaptureRange = pitch !== 0 && clarity > 0.96 && inputVolume !== 0;

   if (isCaptureRange) {
    const closestNote = getClosestNote(pitch, mode);

    if (closestNote !== null) {
     const referencePitch = tuning[closestNote];
     const difference = referencePitch ? Math.abs(referencePitch - pitch) : 0;
     const isInTune = difference <= deviation;

     setIsInTune(isInTune);
    }

    setNote(closestNote);
    setPitch(pitch);
   } else if (pitch) {
    setPitch(0);
   }

   setIsCapturing(isCaptureRange);
   requestId.current = requestAnimationFrame(getPitch);
  };

  getPitch();
 }, [mode, tuning]);

 useEffect(() => {
  if (isListening) {
   (() => detectPitch())();
  }

  return () => {
   if (requestId.current) {
    cancelAnimationFrame(requestId.current);
   }
  };
 }, [detectPitch, isListening]);

 const startTuning = () => {
  setIsListening(true);
 };

 const stopTuning = () => {
  setIsListening(false);
  setIsCapturing(false);
  setNote(null);
  setPitch(null);
  setVolume(0);
  setIsInTune(false);

  if (requestId.current) {
   cancelAnimationFrame(requestId.current);
   requestId.current = 0;
  }
 };

 const changeMode = (newMode: Mode) => {
  setMode(newMode);

  if (requestId.current) {
   cancelAnimationFrame(requestId.current);
  }
 };

 const tuningPitch = note ? tuning[note] : 0;
 const cents = pitch && tuningPitch ? hzToCents(pitch, tuningPitch) : 0;

 return {
  mode,
  pitch,
  note,
  isListening,
  isCapturing,
  volume,
  isInTune,
  device,
  cents,
  startTuning,
  stopTuning,
  changeMode,
 };
}