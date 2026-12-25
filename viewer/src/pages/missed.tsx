import { useState } from 'react';
import { PageTitle, Panel } from '@/components/panel';
import { QuestionBox } from '@/components/quiz';
import { plain } from '@/lib/markdown';
import { useStudy } from '@/lib/study-data';

export function MissedPage() {
  const { questions, state } = useStudy();
  // Taken once, so an answered question stays on screen until the next visit.
  const [list] = useState(() => questions.filter((q) => state.quiz[q.id]?.right === false));
  return (
    <div className="space-y-4">
      <PageTitle description={list.length ? 'Read the section again first, then answer. A right answer removes the question from this page on your next visit.' : 'Nothing here. Questions you miss in a chapter will appear on this page.'}>Missed questions</PageTitle>
      {list.map((q) => (
        <Panel key={q.id}>
          <a className="text-sm font-medium text-primary hover:underline" href={`#guide/${q.chapter}`}>{q.chapter}: {plain(q.section)}</a>
          <QuestionBox question={q} />
        </Panel>
      ))}
    </div>
  );
}
