import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { EvidenceForm } from '@/components/evidence-form';
import { PageTitle, Panel } from '@/components/panel';
import { RouteButton } from '@/components/route-link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { isoDate, useStudy } from '@/lib/study-data';
import { DRILLS } from '../../study.mjs';

type Drill = { id: string; skill: string; title: string; prompt: string; facts: string[]; reveal: string };
const drills = DRILLS as Drill[];

export function AssessmentPage() {
  const { state } = useStudy();
  const cutoff = new Date(`${isoDate()}T12:00:00`);
  cutoff.setDate(cutoff.getDate() - 10);
  const tried = (id: string) => state.attempts.some((x) => x.resource === id);
  const retest = drills.filter((d) => !tried(d.id) && state.attempts.some((x) => x.skill === d.skill && x.method === 'Independent' && x.date <= isoDate(cutoff)));
  // Unseen variants first; previously attempted cases remain available.
  const order = [...drills].sort((a, b) => Number(tried(a.id)) - Number(tried(b.id)));
  return (
    <div className="space-y-6">
      <PageTitle description="Commit an answer first. Uncover facts only when needed, then compare with the model and record how you solved it.">Assessment studio</PageTitle>
      {retest.length > 0 && (
        <Panel title="Delayed transfer check" description="Try a different case at least ten days after the earlier independent effort.">
          <div className="flex flex-wrap gap-2">{retest.map((d) => <RouteButton key={d.id} route={`assessment/${d.id}`}>{d.title}</RouteButton>)}</div>
        </Panel>
      )}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {order.map((d) => {
          const prev = state.attempts.filter((x) => x.resource === d.id).at(-1);
          return (
            <div key={d.id} className="flex flex-col items-start gap-3 rounded-xl border bg-card p-4 shadow-xs">
              <Badge variant="secondary">{d.skill}</Badge>
              <div className="flex-1 font-semibold">{d.title}</div>
              <p className="text-sm text-muted-foreground">{prev ? `Last attempt ${prev.date}` : 'Unattempted'}</p>
              <RouteButton route={`assessment/${d.id}`}>{prev ? 'Retry case' : 'Start case'}</RouteButton>
            </div>
          );
        })}
      </div>
      <Panel title="Full interview sessions">
        <div className="flex flex-wrap gap-2">
          <RouteButton route="exams/mock-interviews">Mocks A–F</RouteButton>
          <RouteButton route="exams/exam-1">Exam 1</RouteButton>
          <RouteButton route="exams/exam-2">Exam 2</RouteButton>
          <RouteButton route="lab/README">Buggy shop lab</RouteButton>
        </div>
      </Panel>
    </div>
  );
}

export function DrillPage({ id }: { id: string }) {
  const drill = drills.find((x) => x.id === id);
  const [answer, setAnswer] = useState('');
  const [facts, setFacts] = useState(0);
  const [committed, setCommitted] = useState<string>();
  const [revealed, setRevealed] = useState(false);
  if (!drill) return <AssessmentPage />;
  const empty = !answer.trim();
  return (
    <div className="space-y-6">
      <PageTitle>{drill.title}</PageTitle>
      <Panel>
        <p>{drill.prompt}</p>
        <div className="grid gap-2">
          <Label htmlFor="answer">Your answer</Label>
          <Textarea id="answer" className="min-h-32" maxLength={8000} readOnly={committed !== undefined} value={answer} onChange={(e) => setAnswer(e.target.value)}
            placeholder="Write your hypothesis or solution before seeing feedback." />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={empty || committed !== undefined || facts === drill.facts.length} onClick={() => setFacts(facts + 1)}>Ask for a fact</Button>
          <Button disabled={empty || committed !== undefined} onClick={() => setCommitted(answer.trim())}>Commit my answer</Button>
          <Button variant="secondary" disabled={committed === undefined || revealed} onClick={() => setRevealed(true)}>Compare with model answer</Button>
        </div>
        {facts > 0 && <ul className="list-disc space-y-1 pl-5">{drill.facts.slice(0, facts).map((f) => <li key={f}>{f}</li>)}</ul>}
        <p role="status" className="text-sm text-muted-foreground">{committed !== undefined ? 'Initial answer committed. Now compare; your original response will be retained.' : ''}</p>
      </Panel>
      {revealed && (
        <>
          <Panel title="Compare with the model"><p>{drill.reveal}</p></Panel>
          <EvidenceForm resource={id} defaultSkill={drill.skill} method={facts ? 'With hints' : 'Independent'} committedAnswer={committed} />
        </>
      )}
      <RouteButton route="assessment" variant="ghost"><ArrowLeft />Back to cases</RouteButton>
    </div>
  );
}
