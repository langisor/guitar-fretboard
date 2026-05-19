// hooks/use-scale.ts
"use client";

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
