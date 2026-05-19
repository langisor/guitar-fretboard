// components/guitar/NoodlerBoard.tsx
"use client";

import { useEffect } from "react";

export function NoodlerBoard() {
  useEffect(() => {
    // SSR-safe registration
    import("noodler/board").then(({ registerBoardComponents }) => {
      registerBoardComponents();
    });
  }, []);

  return (
    // @ts-expect-error — Web Component
    <noodler-board
      scale="A pentatonic-minor"
      waveform="sawtooth"
      effects="delay,reverb"
      theme="dark"
      bend-mode="dynamic"
    />
  );
}
