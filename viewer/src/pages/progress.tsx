import { ArrowRight, BookOpen, Layers, PencilRuler } from 'lucide-react';
import { PageTitle, Panel } from '@/components/panel';
import { RouteButton } from '@/components/route-link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { isDue, isoDate, useStudy, type Task } from '@/lib/study-data';
import { cn } from '@/lib/utils';
import { nextSession, SKILLS, taskRoute } from '../../study.mjs';

function Meter({ name, value, note, className }: { name: string; value: number; note: string; className?: string }) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[9rem_1fr_10rem]">
      <span className="text-sm font-medium">{name}</span>
      <Progress aria-label={name} value={value * 100} className={cn('order-last col-span-2 sm:order-none sm:col-span-1', className)} />
      <span className="text-right text-sm text-muted-foreground tabular-nums">{note}</span>
    </div>
  );
}

function Session() {
  const { plan, state, cards } = useStudy();
  const session = nextSession(plan, state, cards, isoDate()) as { next?: Task; exercise?: Task; due: number; fresh: number };
  const last = localStorage.getItem('sdet-study-resume');
  const tiles = [
    { icon: Layers, heading: 'Review', copy: `${session.due} scheduled reviews · ${session.fresh} new cards`, action: <RouteButton route="cards">{session.due ? 'Review due cards' : 'Learn a new card'}</RouteButton> },
    { icon: BookOpen, heading: 'Continue', copy: session.next?.text ?? 'All planned tasks complete', action: session.next ? <RouteButton route={taskRoute(session.next)} variant="default">Open next task</RouteButton> : <span className="text-sm">No remaining task in this stage</span> },
    { icon: PencilRuler, heading: 'Apply', copy: session.exercise?.text ?? 'Practice an unseen case without notes', action: session.exercise ? <RouteButton route={taskRoute(session.exercise)}>Open exercise</RouteButton> : <RouteButton route="assessment">Start a drill</RouteButton> },
  ];
  return (
    <Panel title="Your next study session" description="Review due cards first, work at your own pace, then produce evidence. Completion ≠ mastery.">
      <div className="grid gap-3 md:grid-cols-3">
        {tiles.map(({ icon: Icon, heading, copy, action }, i) => (
          <div key={heading} className="flex flex-col items-start gap-3 rounded-lg border bg-muted/40 p-4">
            <div className="flex items-center gap-2 font-semibold"><Icon className="size-4 text-primary" />0{i + 1} · {heading}</div>
            <p className="flex-1 text-sm text-muted-foreground">{copy}</p>
            {action}
          </div>
        ))}
      </div>
      {last && <RouteButton route={last} variant="secondary">Resume last material<ArrowRight /></RouteButton>}
    </Panel>
  );
}

function Readiness() {
  const { state } = useStudy();
  return (
    <Panel title="Readiness evidence" description="Self-assessment only. Inspect the answer and supporting evidence; revisit a different case later. A completed checklist or a high quiz score is not a Staff verdict.">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {(SKILLS as string[]).map((skill) => {
          const own = state.attempts.filter((a) => a.skill === skill);
          const independent = own.filter((a) => a.method === 'Independent');
          const newest = own.at(-1);
          const last = independent.at(-1);
          return (
            <div key={skill} className="flex flex-col items-start gap-1.5 rounded-lg border p-4 text-sm text-muted-foreground">
              <div className="text-base font-semibold text-foreground">{skill}</div>
              <p>{last ? `Last independent self-rating: ${last.score}/${last.max} · ${last.date}` : 'No independent evidence yet'}</p>
              <p>{own.length} recorded · {independent.length} independent · {new Set(independent.map((a) => a.date)).size} distinct days</p>
              {newest && <Badge variant="secondary">Latest: {newest.method}</Badge>}
              <RouteButton route="assessment" variant="link">Practice {skill.toLowerCase()}</RouteButton>
            </div>
          );
        })}
      </div>
      <details>
        <summary className="cursor-pointer text-sm font-medium">View recent attempt evidence ({state.attempts.length})</summary>
        <div className="mt-3 space-y-3">
          {state.attempts.slice(-20).reverse().map((a, i) => (
            <div key={i} className="space-y-2 rounded-lg border p-4 text-sm">
              <div className="font-semibold">{a.resource} · {a.skill} · {a.date}</div>
              <p className="text-muted-foreground">{a.method} · {a.score}/{a.max}</p>
              {a.committedAnswer && <pre className="rounded-md bg-muted p-3 whitespace-pre-wrap">{a.committedAnswer}</pre>}
              <p className="whitespace-pre-wrap">{a.note}</p>
            </div>
          ))}
        </div>
      </details>
    </Panel>
  );
}

export function ProgressPage() {
  const { plan, state, cards, testQuestions, passMark, prep, report } = useStudy();
  const tasks = plan.stages.flatMap((s) => s.tasks);
  const open = plan.stages.filter((s) => s.tasks.some((t) => !state.tasks[t.id]));
  const current = open.find((s) => !s.track) ?? open[0]; // tracks run alongside the numbered stages
  const done = tasks.filter((t) => state.tasks[t.id]).length;
  const chapters = new Set(testQuestions.map((q) => q.chapter)).size;
  const passed = Object.values(state.tests).filter((t) => t.best >= passMark).length;
  const due = cards.filter((c) => state.cards[c.id] && isDue(state, c)).length;

  return (
    <div className="space-y-6">
      <PageTitle description={current ? `Now: ${current.track ? '' : `stage ${current.stage} of ${plan.stages.filter((s) => !s.track).length}, `}${current.title}` : 'Every stage is complete.'}>My progress</PageTitle>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[['Plan tasks', `${done}/${tasks.length}`], ['Chapter tests passed', `${passed}/${chapters}`], ['Cards seen', `${Object.keys(state.cards).length}/${cards.length}`], ['Reviews due', String(due)]].map(([name, value]) => (
          <Card key={name} className="gap-1 py-4">
            <CardContent className="px-4">
              <p className="text-sm text-muted-foreground">{name}</p>
              <p className="text-2xl font-bold tabular-nums">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Session />
      <Readiness />
      <Panel title="Card strength" description="Green: strong. Yellow: learning. Gray: not seen.">
        <Meter name="Plan" value={done / tasks.length} note={`${done}/${tasks.length} tasks`} />
        <Meter name="Chapter tests" value={passed / chapters} note={`${passed}/${chapters} passed`} />
        {[...new Set(cards.map((c) => c.topic))].map((topic) => {
          const own = cards.filter((c) => c.topic === topic);
          const seen = own.filter((c) => state.cards[c.id]);
          const strong = seen.filter((c) => state.cards[c.id].box >= 4).length;
          return (
            <div key={topic} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 sm:grid-cols-[9rem_1fr_10rem]">
              <span className="text-sm font-medium">{topic}</span>
              <div className="order-last col-span-2 flex h-2 overflow-hidden rounded-full bg-muted sm:order-none sm:col-span-1">
                <i className="bg-success" style={{ width: `${(strong / own.length) * 100}%` }} />
                <i className="bg-amber-400" style={{ width: `${((seen.length - strong) / own.length) * 100}%` }} />
              </div>
              <span className="text-right text-sm text-muted-foreground tabular-nums">{strong} strong, {seen.length}/{own.length} seen</span>
            </div>
          );
        })}
      </Panel>
      {state.scores.length > 0 && (
        <Panel title="Exams and mocks">
          {state.scores.map((s, i) => <Meter key={i} name={s.id} value={s.score / s.max} note={`${s.score}/${s.max}, ${s.date}`} />)}
        </Panel>
      )}
      <h2 className="pt-4 text-2xl font-semibold tracking-tight">Plan</h2>
      {plan.stages.map((s) => (
        <Panel key={s.title} className={cn(s === current && 'border-primary ring-1 ring-primary')}
          title={<>{s.track ? s.title : `Stage ${s.stage}: ${s.title}`}{s === current && <Badge className="ml-2 align-middle">Now</Badge>}</>}>
          <p className="rounded-lg border-l-4 border-warning bg-warning-soft px-4 py-2 text-sm">Move on when: {s.gate}</p>
          <ul className="divide-y">
            {s.tasks.map((t) => (
              <li key={t.id} className="flex items-start gap-3 py-2.5">
                <label className="flex flex-1 cursor-pointer items-start gap-3 text-sm">
                  <Checkbox className="mt-0.5" checked={Boolean(state.tasks[t.id])} onCheckedChange={(v) => prep(v ? 'done' : 'undo', t.id).catch(report)} />
                  <span className={cn(state.tasks[t.id] && 'text-muted-foreground line-through')}>{t.text}</span>
                </label>
                <RouteButton route={taskRoute(t)} variant="ghost">Open</RouteButton>
              </li>
            ))}
          </ul>
        </Panel>
      ))}
    </div>
  );
}
