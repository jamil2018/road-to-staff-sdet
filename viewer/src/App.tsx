import { useCallback, useEffect, useState } from 'react';
import { Moon, Sun, TriangleAlert, X } from 'lucide-react';
import { AppSidebar } from '@/components/app-sidebar';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { findChapter, OTHER } from '@/lib/chapters';
import { useRoute } from '@/lib/route';
import { loadContent, loadState, sendPrep, StudyContext, type Content, type State } from '@/lib/study-data';
import { toggleTheme, useSystemTheme, useTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { AssessmentPage, DrillPage } from '@/pages/assessment';
import { CardsPage } from '@/pages/cards';
import { DocumentPage } from '@/pages/document';
import { MissedPage } from '@/pages/missed';
import { PracticePage } from '@/pages/practice';
import { ProgressPage } from '@/pages/progress';

const TITLES: Record<string, string> = { progress: 'My progress', assessment: 'Assessment studio', cards: 'Flash cards', missed: 'Missed questions' };

function Page({ page }: { page: string }) {
  if (page === 'progress') return <ProgressPage />;
  if (page === 'cards') return <CardsPage />;
  if (page === 'missed') return <MissedPage />;
  if (page === 'assessment') return <AssessmentPage />;
  if (page.startsWith('assessment/')) return <DrillPage id={page.split('/')[1]} />;
  if (page.startsWith('practice/')) return <PracticePage id={page.split('/')[1]} />;
  return <DocumentPage file={page} />;
}

export function App() {
  const page = useRoute();
  const theme = useTheme();
  useSystemTheme();
  const [content, setContent] = useState<Content>();
  const [state, setState] = useState<State>();
  const [failure, setFailure] = useState('');
  const report = useCallback((error: unknown) => setFailure((error as Error).message), []);
  const prep = useCallback(async (command: string, ...args: (string | number)[]) => {
    await sendPrep(command, args);
    setState(await loadState());
  }, []);
  useEffect(() => {
    Promise.all([loadContent(), loadState()]).then(([c, s]) => { setContent(c); setState(s); }, report);
  }, [report]);
  useEffect(() => { setFailure(''); scrollTo(0, 0); }, [page]);

  const alert = failure && (
    <Alert variant="destructive" className="mb-6">
      <TriangleAlert />
      <AlertTitle>Something went wrong</AlertTitle>
      <AlertDescription>{failure}</AlertDescription>
      <Button variant="ghost" size="icon" aria-label="Dismiss" className="absolute top-2 right-2" onClick={() => setFailure('')}><X /></Button>
    </Alert>
  );
  if (!content || !state) return <main className="p-8">{alert || <p className="text-muted-foreground">Loading...</p>}</main>;

  const chapter = findChapter(page);
  const title = chapter?.[1] ?? OTHER.find(([f]) => f === page)?.[1] ?? TITLES[page.split('/')[0]] ?? 'Coding practice';
  const themeLabel = theme === 'dark' ? 'Light mode' : 'Dark mode';
  const reading = !(page in TITLES) && !page.startsWith('assessment/') && !page.startsWith('practice/');
  return (
    <StudyContext.Provider value={{ ...content, state, prep, report }}>
      <SidebarProvider>
        <AppSidebar page={page} />
        <SidebarInset className="min-w-0">
          <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-5!" />
            <span className="truncate text-sm font-medium">{title}</span>
            <Button variant="outline" size="sm" className="ml-auto" onClick={toggleTheme}>
              {theme === 'dark' ? <Sun /> : <Moon />}{themeLabel}
            </Button>
          </header>
          <div className={cn('mx-auto w-full px-4 py-8 pb-24 sm:px-8', reading ? 'max-w-[76rem]' : 'max-w-5xl')}>
            {alert}
            <Page key={page} page={page} />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </StudyContext.Provider>
  );
}
