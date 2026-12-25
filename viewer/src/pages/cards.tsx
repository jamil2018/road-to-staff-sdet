import { useState } from 'react';
import { PageTitle } from '@/components/panel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { isDue, useStudy, type Card as FlashCard } from '@/lib/study-data';
import { cn } from '@/lib/utils';

function Flip({ card, onGrade }: { card: FlashCard; onGrade: (grade: string) => void }) {
  const [back, setBack] = useState(false);
  const [seen, setSeen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => { setBack(!back); setSeen(true); }}
        className={cn('grid min-h-72 w-full place-content-center gap-4 rounded-2xl border-2 p-8 text-center shadow-sm transition-colors', back ? 'border-success bg-success-soft text-lg' : 'border-primary/60 bg-card text-xl hover:border-primary')}>
        <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">{back ? 'Answer' : 'Question'}</span>
        <span>{back ? card.a : card.q}</span>
      </button>
      {seen && (
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[['miss', 'Missed it', 'border-destructive'], ['hard', 'Hard', 'border-warning'], ['good', 'Got it', 'border-success']].map(([grade, label, color]) => (
            <Button key={grade} variant="outline" size="lg" className={cn('border-2', color, `dark:${color}`)} onClick={() => onGrade(grade)}>{label}</Button>
          ))}
        </div>
      )}
    </>
  );
}

export function CardsPage() {
  const { cards, state, prep, report } = useStudy();
  const [topic, setTopic] = useState('all');
  const [round, setRound] = useState(0);
  const pool = cards.filter((c) => (topic === 'all' || c.topic === topic) && isDue(state, c))
    .sort((a, b) => Number(!state.cards[a.id]) - Number(!state.cards[b.id]));
  const card = pool[0];
  const due = pool.filter((c) => state.cards[c.id]).length;
  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle description="Say the answer aloud, then click the card.">Flash cards</PageTitle>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Label htmlFor="topic">Topic</Label>
        <Select value={topic} onValueChange={setTopic}>
          <SelectTrigger id="topic" className="w-52"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All topics</SelectItem>
            {[...new Set(cards.map((c) => c.topic))].map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
        {card && <span className="ml-auto flex gap-2"><Badge variant="secondary">{card.topic}</Badge><Badge variant="outline">{due} review(s), {pool.length - due} new</Badge></span>}
      </div>
      {card
        ? <Flip key={`${card.id}-${round}`} card={card} onGrade={(grade) => prep('grade', card.id, grade).then(() => setRound((n) => n + 1), report)} />
        : <p className="text-muted-foreground">Nothing due here. Pick another topic or come back tomorrow.</p>}
    </div>
  );
}
