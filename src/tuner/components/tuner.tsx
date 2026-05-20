'use client';

import type { FC } from 'react';
import type { Mode } from '@/tuner/lib/modes';
import { useTuner } from '@/tuner/hooks/use-tuner'; // adjust path as needed
import { range } from '@/tuner/lib/pitch';
import { cn } from '@/lib/utils';
import { Mic, MicOff, Volume2, Settings2, Play, Square } from 'lucide-react';

import { Button } from '../../components/ui/button';
import { Progress } from '../../components/ui/progress';
import {
 Card,
 CardContent,
 CardDescription,
 CardFooter,
 CardHeader,
 CardTitle,
} from '../../components/ui/card';
import {
 Sheet,
 SheetContent,
 SheetDescription,
 SheetHeader,
 SheetTitle,
 SheetTrigger,
} from '../../components/ui/sheet';
import {
 Select,
 SelectContent,
 SelectGroup,
 SelectItem,
 SelectLabel,
 SelectSeparator,
 SelectTrigger,
 SelectValue,
} from '../../components/ui/select';

const bars = Array.from({ length: range / 2 + 1 }, (_, i) => i - range / 4);

export const Tuner: FC = () => {
 const {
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
 } = useTuner();

 return (
  <div className="relative flex min-h-[450px] w-full max-w-md items-center justify-center p-4">
   {!isListening ? (
    <Card className="w-full text-center">
     <CardHeader>
      <CardTitle className="text-2xl font-bold">Audio Tuner</CardTitle>
      <CardDescription>
       Access your microphone to tune your instruments
      </CardDescription>
     </CardHeader>
     <CardContent className="flex flex-col items-center justify-center py-8">
      <div className="rounded-full bg-primary/10 p-6 text-primary animate-pulse">
       <Mic className="h-10 w-10" />
      </div>
     </CardContent>
     <CardFooter className="flex justify-center">
      <Button size="lg" className="gap-2" onClick={startTuning}>
       <Play className="h-4 w-4 fill-current" /> Start Tuning
      </Button>
     </CardFooter>
    </Card>
   ) : (
    <Card className="w-full">
     <CardHeader className="flex flex-row items-center justify-between pb-4 space-y-0">
      <div className="space-y-1">
       <CardTitle className="text-xl font-bold">Tuner</CardTitle>
       <CardDescription className="capitalize">
        {mode.replace(/([A-Z])/g, ' $1')} Mode
       </CardDescription>
      </div>
      <div className="flex items-center gap-2">
       <Button
        variant="outline"
        size="sm"
        onClick={stopTuning}
        className="h-9 text-destructive hover:text-destructive hover:bg-destructive/10"
       >
        <Square className="mr-2 h-3.5 w-3.5 fill-current" /> Stop
       </Button>
       <Sheet>
        <SheetTrigger asChild>
         <Button variant="outline" size="icon" className="h-9 w-9">
          <Settings2 className="h-4 w-4" />
         </Button>
        </SheetTrigger>
        <SheetContent>
         <SheetHeader>
          <SheetTitle>Tuning Settings</SheetTitle>
          <SheetDescription>
           Configure options for instrument tuning detection.
          </SheetDescription>
         </SheetHeader>
         <div className="grid gap-6 py-6">
          <div className="grid gap-2">
           <label className="text-sm font-medium">Tuning Preset</label>
           <Select
            onValueChange={(val) => changeMode(val as Mode)}
            value={mode}
           >
            <SelectTrigger className="w-full">
             <SelectValue placeholder="Mode" />
            </SelectTrigger>
            <SelectContent>
             <SelectGroup>
              <SelectItem value="chromatic">Chromatic</SelectItem>
             </SelectGroup>
             <SelectSeparator />
             <SelectGroup>
              <SelectLabel>Guitar</SelectLabel>
              <SelectItem value="guitarStandard">Standard</SelectItem>
              <SelectItem value="guitarDropD">Drop D</SelectItem>
             </SelectGroup>
             <SelectSeparator />
             <SelectGroup>
              <SelectLabel>Ukulele</SelectLabel>
              <SelectItem value="ukuleleStandard">Standard</SelectItem>
             </SelectGroup>
            </SelectContent>
           </Select>
          </div>

          <div className="grid gap-2">
           <label className="text-sm font-medium">Active Input</label>
           <div className="flex items-center gap-2 rounded-md border p-3 bg-muted/40">
            {device ? (
             <>
              <Mic className="h-4 w-4 text-emerald-500 flex-shrink-0" />
              <span className="truncate text-sm font-medium text-muted-foreground">
               {device}
              </span>
             </>
            ) : (
             <>
              <MicOff className="h-4 w-4 text-destructive flex-shrink-0" />
              <span className="text-sm font-medium text-muted-foreground">
               No input device detected
              </span>
             </>
            )}
           </div>
          </div>
         </div>
        </SheetContent>
       </Sheet>
      </div>
     </CardHeader>

     <CardContent className="space-y-8 py-4">
      <div className="flex h-28 items-center justify-center">
       <p
        className={cn(
         'text-center text-8xl font-black tracking-tight transition-all duration-300',
         isInTune ? 'text-emerald-500' : 'text-foreground/90',
         {
          'opacity-10 scale-90': !isCapturing || !note,
         },
        )}
       >
        {note ?? '-'}
       </p>
      </div>

      <div className="space-y-3">
       <div className="flex justify-between text-xs font-semibold text-muted-foreground">
        <div className="flex-1 text-left">-50</div>
        <div className="text-center">0</div>
        <div className="flex-1 text-right">+50</div>
       </div>

       <div className="relative py-2">
        <div
         className={cn('flex items-end justify-between transition-opacity', {
          'opacity-30': !isCapturing || !note,
         })}
        >
         {bars.map((bar) => (
          <div key={bar}>
           <div
            className={cn(
             'h-6 w-px rounded sm:w-0.5',
             bar === 0
              ? 'h-10 bg-primary'
              : bar % 5 === 0
               ? 'h-8 bg-muted-foreground/50'
               : 'bg-muted-foreground/20',
            )}
           />
          </div>
         ))}
        </div>

        <div
         className="absolute inset-y-0 left-1/2 flex items-center justify-center transition-transform duration-100 ease-out"
         style={{
          transform: `translateX(calc(-50% + ${cents * 0.9}%))`,
         }}
        >
         <div
          className={cn(
           'h-14 w-1 rounded-full shadow-lg transition-colors duration-200',
           isInTune ? 'bg-emerald-500 shadow-emerald-500/20' : 'bg-primary',
           !isCapturing || !note
            ? 'scale-y-0 opacity-0'
            : 'scale-y-100 opacity-100',
          )}
         />
        </div>
       </div>
      </div>

      <div className="grid grid-cols-2 gap-4 rounded-lg bg-muted/30 p-4 text-center">
       <div>
        <span className="block text-xs uppercase tracking-wider text-muted-foreground">
         Offset
        </span>
        <span
         className={cn(
          'text-2xl font-bold tabular-nums',
          !isCapturing || !note ? 'text-muted-foreground/50' : 'text-foreground',
         )}
        >
         {isCapturing && note ? `${Math.round(cents)} ct` : '--'}
        </span>
       </div>
       <div>
        <span className="block text-xs uppercase tracking-wider text-muted-foreground">
         Frequency
        </span>
        <span
         className={cn(
          'text-2xl font-bold tabular-nums',
          !isCapturing || !note ? 'text-muted-foreground/50' : 'text-foreground',
         )}
        >
         {isCapturing && pitch ? `${pitch.toFixed(1)} Hz` : '--'}
        </span>
       </div>
      </div>
     </CardContent>

     <CardFooter className="pt-2">
      <div className="flex w-full items-center gap-3">
       <Volume2 className="h-4 w-4 text-muted-foreground flex-shrink-0" />
       <Progress value={volume} className="h-2 flex-grow" />
      </div>
     </CardFooter>
    </Card>
   )}
  </div>
 );
};