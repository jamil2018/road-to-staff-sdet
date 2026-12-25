import { useState } from 'react';
import { ChevronDown, CircleCheck, CircleHelp } from 'lucide-react';
import { Options, shuffle, Why } from '@/components/answers';
import { Inline } from '@/components/inline';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { rightCount, useStudy, type Question } from '@/lib/study-data';
import { cn } from '@/lib/utils';

function Attempt({ question, onAgain }: { question: Question; onAgain: () => void }) {
  const { prep, report } = useStudy();
  const [options] = useState(() => shuffle(question.options));
  const [chosen, setChosen] = useState<string>();
  const [shown, setShown] = useState(false);
  const [saved, setSaved] = useState<boolean>();
  const record = (right: boolean) => prep('answer', question.id, right ? 'right' : 'wrong').catch(report);
  const again = <Button variant="outline" size="sm" onClick={onAgain}>Try again</Button>;

  return (
    <div className="flex flex-col gap-3 [&>button]:self-start">
      <p className="my-0! font-semibold"><Inline text={question.q} /></p>
      {options.length > 0 ? (
        <>
          <Options options={options} chosen={chosen} feedback onPick={(o) => { setChosen(o.text); record(o.right); }} />
          {chosen !== undefined && (
            <>
              <p role="status" className="my-0! font-medium">{options.find((o) => o.text === chosen)?.right ? 'Right.' : 'Not quite.'}</p>
              <Why text={question.why} />
              {again}
            </>
          )}
        </>
      ) : !shown ? (
        <Button variant="secondary" className="h-auto whitespace-normal" onClick={() => setShown(true)}>I said my answer aloud. Show the model answer</Button>
      ) : (
        <>
          <Why text={question.why} />
          <div className="flex flex-wrap items-center gap-2">
            {saved === undefined ? (
              <>
                <Button size="sm" onClick={() => { setSaved(true); record(true); }}>I had the key points</Button>
                <Button size="sm" variant="outline" onClick={() => { setSaved(false); record(false); }}>I missed something</Button>
              </>
            ) : (
              <>
                <span role="status" className="text-sm font-medium">{saved ? 'Saved: right.' : 'Saved: missed.'}</span>
                {again}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export function QuestionBox({ question }: { question: Question }) {
  const [round, setRound] = useState(0);
  return <Attempt key={round} question={question} onAgain={() => setRound(round + 1)} />;
}

/** The questions after one section of a chapter. */
export function QuickCheck({ questions }: { questions: Question[] }) {
  const { state } = useStudy();
  const right = rightCount(state, questions);
  const passed = right === questions.length;
  return (
    <Collapsible className={cn('quiz my-8 rounded-xl border bg-card shadow-xs', passed ? 'border-success/60' : 'border-warning/60')}>
      <CollapsibleTrigger className="group flex w-full items-center gap-3 px-4 py-3 text-left font-semibold">
        {passed ? <CircleCheck className="size-5 text-success" /> : <CircleHelp className="size-5 text-warning" />}
        <span className="flex-1">Quick check: {questions.length} question{questions.length > 1 ? 's' : ''}</span>
        <Badge variant="secondary">{right} right</Badge>
        <ChevronDown className="size-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent forceMount className="divide-y border-t px-4 data-[state=closed]:hidden">
        {questions.map((q) => <div key={q.id} className="py-4"><QuestionBox question={q} /></div>)}
      </CollapsibleContent>
    </Collapsible>
  );
}
