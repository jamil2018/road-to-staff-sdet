import { useId, useState, type FormEvent } from 'react';
import { Panel } from '@/components/panel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useStudy } from '@/lib/study-data';
import { METHODS, SKILLS } from '../../study.mjs';

type Props = { resource: string; defaultSkill?: string; method?: string; committedAnswer?: string };

export function EvidenceForm({ resource, defaultSkill = 'Implementation', method: fixedMethod, committedAnswer }: Props) {
  const { prep, report } = useStudy();
  const id = useId();
  const [skill, setSkill] = useState(defaultSkill);
  const [method, setMethod] = useState<string>(fixedMethod ?? METHODS[0]);
  const [score, setScore] = useState('');
  const [note, setNote] = useState('');
  const [phase, setPhase] = useState<'open' | 'saving' | 'saved'>('open');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!note.trim() || score === '') return;
    setPhase('saving');
    try {
      await prep('attempt', resource, skill, method, score, '4', note, committedAnswer ?? '');
      setPhase('saved');
    } catch (error) {
      setPhase('open');
      report(error);
    }
  };
  const choice = (name: string, label: string, value: string, set: (v: string) => void, values: string[], disabled = false) => (
    <div className="grid gap-2">
      <Label htmlFor={`${id}-${name}`}>{label}</Label>
      <Select value={value} onValueChange={set} disabled={disabled}>
        <SelectTrigger id={`${id}-${name}`} className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent>{values.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );

  return (
    <Panel className="mt-8" title="Record your attempt" description="Only save after an actual attempt; no score or task is marked automatically.">
      {committedAnswer && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Committed answer:</p>
          <pre className="rounded-lg bg-muted p-3 text-sm whitespace-pre-wrap">{committedAnswer}</pre>
        </div>
      )}
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          {choice('skill', 'Competency', skill, setSkill, SKILLS)}
          {choice('method', 'How you solved it', method, setMethod, METHODS, Boolean(fixedMethod))}
          <div className="grid gap-2">
            <Label htmlFor={`${id}-score`}>Self-rating (0–4)</Label>
            <Input id={`${id}-score`} type="number" min={0} max={4} step={1} required value={score} onChange={(e) => setScore(e.target.value)} />
          </div>
        </div>
        <p className="text-sm text-muted-foreground">0 no meaningful attempt · 1 missing · 2 needed help · 3 solid senior · 4 Staff-level reasoning. Be strict.</p>
        <div className="grid gap-2">
          <Label htmlFor={`${id}-note`}>Evidence / answer / artifact path</Label>
          <Textarea id={`${id}-note`} required maxLength={12000} className="min-h-28" value={note} onChange={(e) => setNote(e.target.value)}
            placeholder="What did you try? What evidence supports your result? What remains uncertain?" />
        </div>
        <Button type="submit" disabled={phase !== 'open'}>{phase === 'saved' ? 'Saved' : 'Save evidence'}</Button>
        <p role="status" className="text-sm text-muted-foreground">{phase === 'saved' ? 'Saved. Return to progress to see the evidence.' : ''}</p>
      </form>
    </Panel>
  );
}
