import { EvidenceForm } from '@/components/evidence-form';
import { PageTitle, Panel } from '@/components/panel';
import { RouteButton } from '@/components/route-link';
import { useStudy } from '@/lib/study-data';

export function PracticePage({ id }: { id: string }) {
  const { plan } = useStudy();
  const task = plan.stages.flatMap((s) => s.tasks).find((t) => t.id === id);
  if (!task) return <><PageTitle>Exercise not found</PageTitle><RouteButton route="progress">Back to progress</RouteButton></>;
  return (
    <>
      <PageTitle>Coding practice</PageTitle>
      <Panel title={task.text}>
        <p>Work in practice/exercises. Start from the prompt, define inputs and expected behavior, then implement and run the relevant test.</p>
        <pre className="overflow-x-auto rounded-lg bg-code p-3 font-mono text-sm text-code-foreground">node tools/prep.mjs test &lt;exercise&gt;</pre>
        <p className="text-sm text-muted-foreground">Do not open solutions before attempting. Record the actual command, observed result and remaining gaps.</p>
      </Panel>
      <EvidenceForm resource={id} />
    </>
  );
}
