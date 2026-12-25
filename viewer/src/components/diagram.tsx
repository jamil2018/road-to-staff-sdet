import { useEffect, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { renderDiagram } from '@/lib/diagrams';
import { useTheme } from '@/lib/theme';

export function Diagram({ source }: { source: string }) {
  const theme = useTheme();
  const [svg, setSvg] = useState('');
  const [failed, setFailed] = useState('');
  useEffect(() => {
    let live = true;
    renderDiagram(source, theme).then(
      (result) => live && setSvg(result),
      (error: Error) => live && setFailed(error.message),
    );
    return () => { live = false; };
  }, [source, theme]);

  if (failed) return <pre role="alert">{`This diagram could not be drawn: ${failed}\n\n${source}`}</pre>;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <div role="button" tabIndex={0} aria-label="Enlarge diagram" title="Click to enlarge"
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } }}
          className="group relative my-6 min-h-24 cursor-zoom-in overflow-hidden rounded-xl border bg-card p-4 shadow-xs transition-colors hover:border-ring">
          <Maximize2 aria-hidden className="absolute top-3 right-3 size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
          <div className="mermaid" dangerouslySetInnerHTML={{ __html: svg }} />
        </div>
      </DialogTrigger>
      <DialogContent className="h-[92vh] w-[96vw] max-w-none grid-rows-[auto_1fr] sm:max-w-none">
        <DialogTitle>Diagram</DialogTitle>
        <DialogDescription className="sr-only">Enlarged view of the diagram</DialogDescription>
        <div className="min-h-0 overflow-auto [&_svg]:h-full [&_svg]:w-full [&_svg]:max-w-none!" dangerouslySetInnerHTML={{ __html: svg }} />
      </DialogContent>
    </Dialog>
  );
}
