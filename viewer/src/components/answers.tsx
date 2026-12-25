import { CircleCheck, CircleX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Inline } from '@/components/inline';
import type { Option } from '@/lib/study-data';
import { cn } from '@/lib/utils';

export const shuffle = <T,>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Multiple choice buttons. With `feedback` the right and wrong answers are marked after a pick. */
export function Options({ options, chosen, feedback, onPick }: { options: Option[]; chosen?: string; feedback: boolean; onPick: (option: Option) => void }) {
  const answered = chosen !== undefined;
  return (
    <div className="flex flex-col gap-2">
      {options.map((option) => {
        const right = answered && feedback && option.right;
        const wrong = answered && feedback && !option.right && option.text === chosen;
        return (
          <Button key={option.text} variant="outline" disabled={answered} onClick={() => onPick(option)}
            className={cn('option h-auto w-full justify-start gap-3 py-3 text-left font-normal whitespace-normal disabled:opacity-100',
              right && 'right border-success bg-success-soft dark:border-success dark:bg-success-soft',
              wrong && 'wrong border-destructive bg-danger-soft dark:border-destructive dark:bg-danger-soft',
              answered && !feedback && option.text === chosen && 'border-primary bg-accent')}>
            <Inline text={option.text} className="flex-1" />
            {right && <CircleCheck aria-label="Right answer" className="text-success" />}
            {wrong && <CircleX aria-label="Your answer" className="text-destructive" />}
          </Button>
        );
      })}
    </div>
  );
}

export function Why({ text }: { text: string }) {
  return <div className="why rounded-lg bg-muted px-4 py-3 text-[0.95rem]"><Inline text={text} /></div>;
}
