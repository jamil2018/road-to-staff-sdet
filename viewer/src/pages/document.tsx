import { Fragment, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ChapterTest } from '@/components/chapter-test';
import { Diagram } from '@/components/diagram';
import { EvidenceForm } from '@/components/evidence-form';
import { Panel } from '@/components/panel';
import { QuickCheck } from '@/components/quiz';
import { RouteButton } from '@/components/route-link';
import { Simulation } from '@/components/sim';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { AREA_DOT, findChapter, GROUPS } from '@/lib/chapters';
import { diagramsDrawn } from '@/lib/diagrams';
import { plain, toParts, type Part } from '@/lib/markdown';
import { rightCount, useStudy } from '@/lib/study-data';
import { cn } from '@/lib/utils';

const LEGEND = [
  ['Green: goal or good choice', 'border-[#2d6a4f] bg-[#d8f3dc]'],
  ['Yellow: decision or key point', 'border-[#e67700] bg-[#fff3bf]'],
  ['Red: risk or failure', 'border-[#c92a2a] bg-[#ffe0e0]'],
  ['Blue: normal step or system', 'border-[#1d4ed8] bg-[#dbeafe]'],
];

function Contents({ headings }: { headings: Extract<Part, { kind: 'heading' }>[] }) {
  return (
    <aside className="sticky top-20 hidden max-h-[calc(100vh-6rem)] w-56 shrink-0 self-start overflow-y-auto xl:block">
      <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">On this page</p>
      <ul className="space-y-0.5 border-l">
        {headings.map((h) => (
          <li key={h.id}>
            <button type="button" onClick={() => document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' })}
              className="-ml-px w-full border-l border-transparent py-1 pl-3 text-left text-[0.82rem] leading-5 text-muted-foreground hover:border-primary hover:text-foreground">
              {h.text}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}

/** A lesson, exam or other Markdown file of the workspace. */
export function DocumentPage({ file }: { file: string }) {
  const { state, questions, testQuestions } = useStudy();
  const [parts, setParts] = useState<Part[]>();
  const [error, setError] = useState('');
  const [ready, setReady] = useState<string>();

  useEffect(() => {
    let live = true;
    fetch(`/md/${file}.md`)
      .then(async (res) => {
        if (!res.ok) throw new Error('This page does not exist.');
        const text = await res.text();
        if (!live) return;
        localStorage.setItem('sdet-study-resume', file);
        setParts(toParts(text, file));
      })
      .catch((e: Error) => live && setError(e.message));
    return () => { live = false; };
  }, [file]);
  // The diagrams' own effects run first, so the queue already holds all of them here.
  useEffect(() => {
    if (parts) diagramsDrawn().then(() => setReady(file));
  }, [parts, file]);

  if (error) return <p role="alert" className="text-destructive">{error}</p>;
  if (!parts) return <div className="space-y-4" aria-label="Loading"><Skeleton className="h-10 w-2/3" /><Skeleton className="h-5 w-full" /><Skeleton className="h-5 w-5/6" /><Skeleton className="h-64 w-full" /></div>;

  const chapter = findChapter(file);
  const name = chapter?.[0];
  const group = GROUPS.find((g) => g.chapters.includes(chapter!));
  const at = group ? group.chapters.indexOf(chapter!) : -1;
  const own = questions.filter((q) => q.chapter === name);
  const test = testQuestions.filter((q) => q.chapter === name);
  const headings = parts.filter((p) => p.kind === 'heading');
  const sections = own.map((q) => [q, plain(q.section)] as const);
  const titleAt = parts.findIndex((p) => p.kind === 'html' && p.html.includes('<h1'));

  const intro = chapter && (
    <div className="my-5 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline"><i className={cn('size-2 rounded-full', AREA_DOT[chapter[2]])} />{group!.label}</Badge>
        {LEGEND.map(([text, color]) => <span key={text} className={cn('rounded-md border px-2 py-0.5 text-xs text-slate-900', color)}>{text}</span>)}
      </div>
      {own.length > 0 && (
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span>Section quizzes: {rightCount(state, own)} of {own.length} right.</span>
          <Progress aria-label="Section quizzes" value={(rightCount(state, own) / own.length) * 100} className="max-w-48" />
        </div>
      )}
    </div>
  );

  return (
    <div className="flex gap-10">
      <article className="min-w-0 flex-1" data-document={file} data-ready={ready}>
        {file === 'exams/mock-interviews' && (
          <Panel className="mb-6">
            <RouteButton route="assessment" variant="default">Start a spoiler-free drill</RouteButton>
            <p className="text-sm text-muted-foreground">Interviewer reference below. Open only when preparing or marking a mock.</p>
          </Panel>
        )}
        {parts.map((part, i) => {
          let node;
          if (part.kind === 'html') node = <div className="prose" dangerouslySetInnerHTML={{ __html: part.html }} />;
          else if (part.kind === 'heading') node = <div className="prose"><h2 id={part.id} className="mt-12!" dangerouslySetInnerHTML={{ __html: part.html }} /></div>;
          else if (part.kind === 'diagram') node = <Diagram source={part.source} />;
          else if (part.kind === 'sim') node = <Simulation name={part.name} />;
          else {
            const list = sections.filter(([, s]) => s === part.section).map(([q]) => q);
            node = list.length > 0 && <QuickCheck questions={list} />;
          }
          return <Fragment key={i}>{node}{i === titleAt && intro}</Fragment>;
        })}
        {test.length > 0 && (
          <section>
            <div className="prose"><h2 id="chapter-test">Chapter test</h2></div>
            <ChapterTest chapter={name!} questions={test} />
          </section>
        )}
        {(file.startsWith('exams/') || file === 'lab/README') && <EvidenceForm resource={file} defaultSkill={file === 'lab/README' ? 'Implementation' : 'Architecture'} />}
        {group && (
          <nav aria-label="Chapters" className="mt-12 flex flex-wrap justify-between gap-3 border-t pt-6">
            {at > 0 ? <RouteButton route={`guide/${group.chapters[at - 1][0]}`} size="default"><ArrowLeft />{group.chapters[at - 1][1]}</RouteButton> : <span />}
            {at < group.chapters.length - 1 && <RouteButton route={`guide/${group.chapters[at + 1][0]}`} size="default">{group.chapters[at + 1][1]}<ArrowRight /></RouteButton>}
          </nav>
        )}
      </article>
      {headings.length > 2 && <Contents headings={headings} />}
    </div>
  );
}
