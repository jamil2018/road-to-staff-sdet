import { inlineHtml } from '@/lib/markdown';
import { cn } from '@/lib/utils';

/** One line of Markdown from the study files. */
export function Inline({ text, className }: { text: string; className?: string }) {
  return <span className={cn('inline-md', className)} dangerouslySetInnerHTML={{ __html: inlineHtml(text) }} />;
}
