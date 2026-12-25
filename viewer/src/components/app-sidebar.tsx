import { useEffect } from 'react';
import { Check, ChevronRight, CircleAlert, GraduationCap, Layers, LayoutDashboard, Target } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarRail, useSidebar,
} from '@/components/ui/sidebar';
import { AREA_DOT, GROUPS, OTHER, type Chapter } from '@/lib/chapters';
import { isDue, percent, rightCount, useStudy } from '@/lib/study-data';
import { cn } from '@/lib/utils';

export function AppSidebar({ page }: { page: string }) {
  const { plan, cards, questions, state, passMark } = useStudy();
  const { setOpenMobile } = useSidebar();
  useEffect(() => setOpenMobile(false), [page, setOpenMobile]);

  const due = cards.filter((c) => state.cards[c.id] && isDue(state, c)).length;
  const fresh = cards.filter((c) => !state.cards[c.id]).length;
  const missed = questions.filter((q) => state.quiz[q.id]?.right === false).length;
  const doneTasks = plan.stages.flatMap((s) => s.tasks).filter((t) => state.tasks[t.id]);

  const item = (route: string, label: React.ReactNode, extra?: { icon?: React.ReactNode; badge?: React.ReactNode; title?: string }) => (
    <SidebarMenuItem key={route}>
      <SidebarMenuButton asChild isActive={page === route} className={extra?.badge ? 'pr-12' : undefined}>
        <a href={`#${route}`} aria-current={page === route ? 'page' : undefined} title={extra?.title}>{extra?.icon}<span>{label}</span></a>
      </SidebarMenuButton>
      {extra?.badge && <SidebarMenuBadge>{extra.badge}</SidebarMenuBadge>}
    </SidebarMenuItem>
  );
  const chapterItem = ([file, title, area]: Chapter, i: number) => {
    const own = questions.filter((q) => q.chapter === file);
    const right = rightCount(state, own);
    const best = state.tests[file]?.best;
    const read = doneTasks.some((t) => t.text.includes(`guide/${file}`));
    const notes = [read && 'read', right > 0 && `${right}/${own.length} quiz questions right`, best !== undefined && `test ${percent(best)}${best >= passMark ? ' passed' : ''}`].filter(Boolean);
    return item(`guide/${file}`, `${i + 1}. ${title}`, {
      icon: <i aria-hidden className={cn('mx-1 size-2 shrink-0 rounded-full', AREA_DOT[area])} />,
      title: notes.join(', ') || undefined,
      badge: best !== undefined ? <span className={cn(best >= passMark && 'text-success')}>{percent(best)}</span>
        : read ? <Check aria-label="read" className="size-3.5 text-success" /> : right > 0 ? `${right}/${own.length}` : undefined,
    });
  };
  const group = (label: string, open: boolean, children: React.ReactNode) => (
    <Collapsible key={label} defaultOpen={open} className="group/collapsible">
      <SidebarGroup className="py-0">
        <SidebarGroupLabel asChild>
          <CollapsibleTrigger className="hover:bg-sidebar-accent">
            {label}<ChevronRight className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90" />
          </CollapsibleTrigger>
        </SidebarGroupLabel>
        <CollapsibleContent>
          <SidebarGroupContent><SidebarMenu>{children}</SidebarMenu></SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );

  return (
    <Sidebar>
      <SidebarHeader>
        <a href="#progress" className="flex items-center gap-2.5 px-2 py-1.5 font-semibold">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground"><GraduationCap className="size-4.5" /></span>
          Road to Staff SDET
        </a>
      </SidebarHeader>
      <SidebarContent className="gap-2 pb-6">
        <SidebarGroup>
          <SidebarMenu>
            {item('progress', 'My progress', { icon: <LayoutDashboard /> })}
            {item('assessment', 'Assessment studio', { icon: <Target /> })}
            {item('cards', 'Flash cards', { icon: <Layers />, badge: `${due} due`, title: `${due} due, ${fresh} new` })}
            {item('missed', 'Missed questions', { icon: <CircleAlert />, badge: missed || undefined })}
          </SidebarMenu>
        </SidebarGroup>
        {GROUPS.map((g, i) => group(g.label, i === 0 || g.chapters.some(([f]) => page === `guide/${f}`), g.chapters.map(chapterItem)))}
        {group('Practice', true, OTHER.map(([file, title]) => item(file, title)))}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
