import { useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { SIMS } from '../../sims.mjs';

type Sim = { title: string; prompt: string; code: string; boxes: string[]; steps: { lines: number[]; note: string; boxes: string[][] }[] };

export function Simulation({ name }: { name: string }) {
  const [at, setAt] = useState(-1);
  const sim = (SIMS as Record<string, Sim>)[name];
  if (!sim) return <p className="text-destructive">Unknown simulation: {name}</p>;
  const step = sim.steps[at];
  return (
    <Card data-sim={name} className="my-8 gap-4">
      <CardHeader>
        <h3 className="m-0! text-base font-semibold">{sim.title}</h3>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ol className="sim-code m-0! list-none overflow-x-auto rounded-lg border bg-code py-3 pl-0! font-mono text-sm leading-6 text-code-foreground">
          {sim.code.split('\n').map((text, i) => (
            <li key={i} className={cn('my-0! flex w-max min-w-full gap-4 border-l-4 border-transparent pr-4 pl-2 whitespace-pre', step?.lines.includes(i + 1) && 'now border-amber-400 bg-white/15')}>
              <span aria-hidden className="w-6 shrink-0 text-right text-code-foreground/45 select-none">{i + 1}</span>
              <span>{text || ' '}</span>
            </li>
          ))}
        </ol>
        <p role="status" className="my-0! min-h-16 rounded-lg border-l-4 border-warning bg-warning-soft px-4 py-3">{step ? step.note : sim.prompt}</p>
        {step && (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(170px,1fr))] gap-3">
            {sim.boxes.map((label, i) => (
              <div key={label} className="rounded-lg border bg-muted/50 p-3">
                <div className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</div>
                <div className="flex flex-col items-stretch gap-1.5">
                  {step.boxes[i].length
                    ? step.boxes[i].map((item, n) => <Badge key={n} variant="outline" className="justify-start border-primary/40 bg-primary/10 font-mono text-[0.8rem] whitespace-normal">{item}</Badge>)
                    : <span className="text-sm text-muted-foreground italic">empty</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className="flex-wrap gap-2">
        <Button variant="outline" disabled={at < 0} onClick={() => setAt(at - 1)}><ChevronLeft />Back</Button>
        <Button disabled={at === sim.steps.length - 1} onClick={() => setAt(at + 1)}>{at < 0 ? 'Show first step' : 'Next step'}<ChevronRight /></Button>
        <Button variant="ghost" onClick={() => setAt(-1)}><RotateCcw />Start again</Button>
        <div className="ml-auto flex items-center gap-3 text-sm text-muted-foreground">
          <Progress aria-label="Simulation progress" value={((at + 1) / sim.steps.length) * 100} className="w-24" />
          <span>{step ? `Step ${at + 1} of ${sim.steps.length}` : `${sim.steps.length} steps`}</span>
        </div>
      </CardFooter>
    </Card>
  );
}
