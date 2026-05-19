// components/guitar/GuitarApp.tsx
"use client";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { useState } from "react";
import { useGuitarSampler } from "@/guitar/hooks/use-guitar-sampler";
import { useScale } from "@/guitar/hooks/use-scale";
import type { NoteName, ScaleType } from "noodler/scale";
import { StringRow } from "@/guitar/components/string-row";
// أوتار الغيتار القياسية
const GUITAR_STRINGS: Array<{ note: NoteName; octave: number }> = [
  { note: "E", octave: 4 },
  { note: "B", octave: 3 },
  { note: "G", octave: 3 },
  { note: "D", octave: 3 },
  { note: "A", octave: 2 },
  { note: "E", octave: 2 },
];

//
const NOTE_NAMES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];

export function GuitarApp() {
  const { playNote } = useGuitarSampler();
  const [root, setRoot] = useState<NoteName>("A");
  const [scaleType, setScaleType] = useState<ScaleType>("pentatonic-minor");
  const scale = useScale(root, scaleType);

  // نوت السلّم كـ Set للتحقق السريع
  const scaleNoteNames = new Set(scale.notes.map((n) => n.name));

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold">🎸 Guitar App</h1>

      {/* Controls */}
      <div className="flex gap-4">
        <Field>
          <FieldContent>
            <FieldLabel htmlFor="root">Root Note</FieldLabel>
            <FieldDescription>
              Choose the root note of the scale.
            </FieldDescription>
          </FieldContent>
          <Select
            value={root}
            onValueChange={(value) => setRoot(value as NoteName)}
          >
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Select root" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {NOTE_NAMES.map((note) => (
                  <SelectItem key={note} value={note}>
                    {note}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldContent>
            <FieldLabel htmlFor="scale-type">Scale Type</FieldLabel>
            <FieldDescription>
              Choose the type of scale to display on the fretboard.
            </FieldDescription>
          </FieldContent>
          <Select
            value={scaleType}
            onValueChange={(value) => setScaleType(value as ScaleType)}
          >
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select scale type" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="major">Major</SelectItem>
                <SelectItem value="minor">Minor</SelectItem>
                <SelectItem value="pentatonic-major">
                  Pentatonic Major
                </SelectItem>
                <SelectItem value="pentatonic-minor">
                  Pentatonic Minor
                </SelectItem>
                <SelectItem value="blues">Blues</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      </div>

      {/* الفريتبورد */}
      <div className="space-y-1">
        {GUITAR_STRINGS.map((string, i) => (
          <StringRow
            key={i}
            stringNote={string.note}
            octave={string.octave}
            scaleNoteNames={scaleNoteNames}
            onPlay={playNote}
            fretCount={12}
          />
        ))}
      </div>
    </div>
  );
}
