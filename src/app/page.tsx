import { GuitarApp } from "@/guitar/components/guitar-app";
export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <h1 className="text-4xl font-bold mb-4">Welcome to Noodler Guitar App</h1>
      <p className="text-lg text-zinc-700 dark:text-zinc-300">
        This is a guitar app built with Next.js and Noodler. Explore scales,
        chords, and play around!
      </p>
      <GuitarApp />
    </div>
  );
}
