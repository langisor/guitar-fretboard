"use client";

import { Chord, Scale } from "tonal";

export default function TonalPage() {

 const scales = Scale.names();
 const majorScale = Chord.get("Cmaj7");

 return (
  <div className="p-20">
   {/* <pre className="text-secondary-50">{JSON.stringify(Chord.get("Cm"), null, 2)}</pre> */}
   {/* <pre className="text-secondary-50">{JSON.stringify(Scale.get("Cmaj"), null, 2)}</pre> */}
   {/* <pre className="text-secondary-50">{JSON.stringify(scales, null, 2)}</pre> */}
   <pre className="text-secondary-50">{JSON.stringify(majorScale, null, 2)}</pre>
  </div>
 );
}