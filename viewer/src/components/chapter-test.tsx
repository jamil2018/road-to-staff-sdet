import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Options, shuffle, Why } from '@/components/answers';
import { Inline } from '@/components/inline';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { plain } from '@/lib/markdown';
import { percent, useStudy, type Question } from '@/lib/study-data';

type Miss = { question: Question; chosen: string };
type Run =
  | { stage: 'intro' }
  | { stage: 'ask'; closed: boolean; order: Question[]; choices: string[][]; at: number; chosen?: string; missed: Miss[] }
  | { stage: 'done'; missed: Miss[]; save: 'saving' | 'saved' | string };

// Kept outside the page, so looking something up elsewhere does not lose a test in progress.
const runs = new Map<string, Run>();
const listeners = new Set<() => void>();
const INTRO: Run = { stage: 'intro' };
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
function setRun(chapter: string, run: Run) {
  runs.set(chapter, run);
  for (const listener of listeners) listener();
}

export function ChapterTest({ chapter, questions }: { chapter: string; questions: Question[] }) {
  const { state, passMark, prep } = useStudy();
  const run = useSyncExternalStore(subscribe, () => runs.get(chapter) ?? INTRO);
  const [mode, setMode] = useState('learn');
  const needed = Math.ceil(questions.length * passMark);
  const last = state.tests[chapter];
  const box = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLParagraphElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const position = run.stage === 'ask' ? run.at : run.stage;
  const moved = useRef(position);

  // Follow the test with the keyboard focus, but leave the page alone when it first opens.
  useEffect(() => {
    if (moved.current === position) return;
    moved.current = position;
    title.current?.focus({ preventScroll: true });
    box.current?.scrollIntoView({ block: 'nearest' });
  }, [position]);
  const answered = run.stage === 'ask' && run.chosen !== undefined;
  useEffect(() => { if (answered) next.current?.focus(); }, [answered]);

  const start = () => {
    const order = shuffle(questions);
    setRun(chapter, { stage: 'ask', closed: mode === 'closed', order, at: 0, missed: [], choices: order.map((q) => shuffle(q.options).map((o) => o.text)) });
  };
  const finish = async (closed: boolean, missed: Miss[]) => {
    setRun(chapter, { stage: 'done', missed, save: 'saving' });
    try {
      await prep('chapter-result', '--mode', closed ? 'closed' : 'learn', chapter, ...(missed.length ? missed.map((m) => m.question.id) : ['none']));
      setRun(chapter, { stage: 'done', missed, save: 'saved' });
    } catch (error) {
      setRun(chapter, { stage: 'done', missed, save: `The result was not saved: ${(error as Error).message}` });
    }
  };

  let body;
  if (run.stage === 'intro') {
    body = (
      <>
        <p className="my-0!">{questions.length} multiple choice questions about the whole chapter. To pass, get {needed} right.</p>
        {last && <p className="my-0! text-muted-foreground">Last time: {last.score} of {last.total}. Best: {percent(last.best)}{last.best >= passMark ? ', passed' : ''}. Tries: {last.tries}.</p>}
        <RadioGroup value={mode} onValueChange={setMode} aria-label="Mode" className="grid gap-3 sm:grid-cols-2">
          {[['learn', 'Learning mode', 'Feedback after each question'], ['closed', 'Closed-book', 'Feedback at the end']].map(([value, name, copy]) => (
            <Label key={value} className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent">
              <RadioGroupItem value={value} />
              <span className="grid gap-1">{name}<span className="font-normal text-muted-foreground">{copy}</span></span>
            </Label>
          ))}
        </RadioGroup>
        <Button onClick={start}>{last ? 'Take the test again' : 'Start the test'}</Button>
      </>
    );
  } else if (run.stage === 'ask') {
    const { closed, order, at, chosen, missed } = run;
    const question = order[at];
    const options = run.choices[at].map((text) => question.options.find((o) => o.text === text)!);
    const isLast = at + 1 === order.length;
    body = (
      <>
        <p className="my-0! text-sm text-muted-foreground">Question {at + 1} of {order.length}{closed ? '' : `, ${at - missed.length + (chosen !== undefined && options.find((o) => o.text === chosen)?.right ? 1 : 0)} right so far`}</p>
        <Progress aria-label="Test progress" value={(at / order.length) * 100} />
        <p ref={title} tabIndex={-1} className="my-0! text-lg font-semibold outline-none"><Inline text={question.q} /></p>
        <Options options={options} chosen={chosen} feedback={!closed}
          onPick={(o) => setRun(chapter, { ...run, chosen: o.text, missed: o.right ? missed : [...missed, { question, chosen: o.text }] })} />
        {chosen !== undefined && (
          <>
            {closed ? <p role="status" className="my-0!">Answer recorded. Feedback is available at the end.</p> : (
              <div className="space-y-2">
                <p role="status" className="my-0! font-medium">{options.find((o) => o.text === chosen)?.right ? 'Right.' : 'Not quite.'}</p>
                <Why text={question.why} />
              </div>
            )}
            <Button ref={next} onClick={() => (isLast ? finish(closed, missed) : setRun(chapter, { ...run, at: at + 1, chosen: undefined }))}>
              {isLast ? 'See the result' : 'Next question'}
            </Button>
          </>
        )}
      </>
    );
  } else {
    const { missed, save } = run;
    const score = questions.length - missed.length;
    const jump = (section: string) => [...document.querySelectorAll('main h2')].find((h) => h.textContent?.trim() === plain(section))?.scrollIntoView();
    body = (
      <>
        <p ref={title} tabIndex={-1} className="my-0! text-2xl font-semibold outline-none">{score} of {questions.length} right. {score >= needed ? 'Passed.' : `Not passed yet, you need ${needed}.`}</p>
        <Progress aria-label="Score" value={(score / questions.length) * 100} />
        <p role="status" className={save === 'saved' || save === 'saving' ? 'my-0! text-muted-foreground' : 'my-0! text-destructive'}>{save === 'saving' ? 'Saving...' : save === 'saved' ? 'Result saved.' : save}</p>
        {missed.length > 0 && (
          <>
            <p className="my-0!">Read these sections again, then take the test again:</p>
            <div className="flex flex-wrap gap-2">
              {[...new Set(missed.map((m) => m.question.section))].map((section) => (
                <Button key={section} variant="secondary" size="sm" className="h-auto whitespace-normal" onClick={() => jump(section)}>{plain(section)}</Button>
              ))}
            </div>
            <details>
              <summary>Look at the {missed.length} missed question{missed.length > 1 ? 's' : ''}</summary>
              <div className="divide-y">
                {missed.map(({ question, chosen }) => (
                  <div key={question.id} className="space-y-2 py-4">
                    <p className="my-0! font-semibold"><Inline text={question.q} /></p>
                    <p className="my-0!">You chose: <Inline text={chosen} /></p>
                    <p className="my-0!">Right: <Inline text={question.options.find((o) => o.right)!.text} /></p>
                    <Why text={question.why} />
                  </div>
                ))}
              </div>
            </details>
          </>
        )}
        <Button variant="outline" onClick={() => setRun(chapter, INTRO)}>Take the test again</Button>
      </>
    );
  }

  return (
    <Card ref={box} className="test">
      <CardContent className="flex flex-col items-stretch gap-4 [&>button]:self-start">{body}</CardContent>
    </Card>
  );
}
