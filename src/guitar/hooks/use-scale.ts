// hooks/use-scale.ts
// Note: Commented out because the 'noodler/scale' module is not present in this workspace, 
// and this hook is currently unused.
"use client";

/*
import { useMemo } from "react";
import { generateScale, resolveChordProgression } from "noodler/scale";
import type { ScaleType, NoteName } from "noodler/scale";

export function useScale(root: NoteName, type: ScaleType, octave = 4) {
  const scale = useMemo(
    () => generateScale({ root, type, octave }),
    [root, type, octave],
  );
  return scale;
}
*/
export {};
