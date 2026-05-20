"use client";

import { Chord, Scale, Interval, Key, Note } from "tonal";
import FretboardRender from "@/guitar/components/fretboard";
// C major scale: C D E F G A B

// Formula for major scale (intervals from the tonic):
// W - W - H - W - W - W - H
// where W = whole step (2 semitones), H = half step (1 semitone)

// Intervals in semitones:
// 0 (root)
// 2 (major second)
// 4 (major third)
// 5 (perfect fourth)
// 7 (perfect fifth)
// 9 (major sixth)
// 11 (major seventh)

export default function FretboardPage() {
 const notes = Scale.get("D major").notes;
 const intervals = notes.map((note) => Interval.distance("D", note));
 console.log("notes", notes);
 console.log("intervals", intervals);


 return (
  <div className="p-20">
   <FretboardRender />
  </div>
 );
}