"use client";

import { useState } from "react";
import { Tuner } from "@/tuner/components/tuner";
import FretboardRender from "@/guitar/components/fretboard";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Guitar, Mic, Music, Sparkles } from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState("tuner");

  return (
    <div className="dark min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950 relative overflow-hidden">
      {/* Decorative ambient background glows */}
      <div className="absolute top-0 left-1/4 -translate-x-1/2 w-[400px] h-[400px] md:w-[500px] md:h-[500px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 translate-x-1/2 w-[450px] h-[450px] md:w-[600px] md:h-[600px] bg-emerald-500/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Header */}
      <header className="border-b border-slate-900/60 bg-slate-950/60 backdrop-blur-md sticky top-0 z-50 py-4 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-3 gap-3">
            <div className="p-2 rounded-xl bg-linear-to-tr from-amber-500 to-emerald-500 text-slate-950 font-bold shadow-md shadow-amber-500/20">
              <Guitar className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-black bg-linear-to-r from-amber-400 via-emerald-400 to-indigo-500 bg-clip-text text-transparent tracking-tight">
                Noodler Guitar
              </h1>
              <p className="text-[10px] text-slate-400 font-semibold tracking-widest uppercase font-mono">
                Studio Companion
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 bg-slate-900 border border-slate-800/80 px-3 py-1 rounded-full flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Web Audio Ready
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 md:px-6 md:py-8 flex flex-col gap-6 z-10">
        
        {/* Tabs Control */}
        <Tabs defaultValue="tuner" onValueChange={setActiveTab} className="w-full flex flex-col gap-6">
          <div className="flex flex-col gap-4 bg-slate-900/40 border border-slate-900/60 p-5 rounded-2xl backdrop-blur-sm shadow-xl">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <span className="text-xs font-bold tracking-wider text-amber-400 uppercase font-mono">All-in-One Sandbox</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {activeTab === "tuner" ? "Instrument Tuner" : "Interactive Fretboard"}
              </h2>
              <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-full leading-relaxed">
                {activeTab === "tuner" 
                  ? "Tune your guitar, ukulele, or other instruments in real-time. Make sure to allow microphone access when prompted."
                  : "Explore scales, chord shapes, alternate tunings, and hear high-quality guitar samples on click."}
              </p>
            </div>

            <TabsList className="grid grid-cols-2 gap-2 bg-slate-950 border border-slate-800/80 p-1 rounded-xl">
              <TabsTrigger value="tuner" className="w-full justify-center rounded-xl px-3 py-2 font-semibold text-xs sm:text-sm">
                <Mic className="h-4 w-4" />
                Tuner
              </TabsTrigger>
              <TabsTrigger value="fretboard" className="w-full justify-center rounded-xl px-3 py-2 font-semibold text-xs sm:text-sm">
                <Music className="h-4 w-4" />
                Fretboard
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 w-full transition-all duration-300">
            <TabsContent value="tuner" className="flex justify-center items-center py-2">
              <Tuner />
            </TabsContent>
            
            <TabsContent value="fretboard" className="py-2">
              <FretboardRender />
            </TabsContent>
          </div>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="py-6 px-6 border-t border-slate-900/60 bg-slate-950/40 text-center text-xs text-slate-500">
        <p>© 2026 Noodler Guitar Lab. All rights reserved.</p>
      </footer>
    </div>
  );
}
