import type { Theme } from '@/lib/theme';

let count = 0;
// Mermaid draws one diagram at a time, so a theme change never interrupts a drawing in progress.
let queue: Promise<unknown> = Promise.resolve();

export function renderDiagram(source: string, theme: Theme): Promise<string> {
  const job = queue.catch(() => {}).then(async () => {
    const { default: mermaid } = await import('mermaid');
    const dark = theme === 'dark';
    mermaid.initialize({
      startOnLoad: false,
      theme: dark ? 'dark' : 'default',
      fontFamily: '"Inter Variable", "Segoe UI", system-ui, sans-serif',
      themeVariables: { fontSize: '15px', xyChart: { plotColorPalette: dark ? '#5fbf8f, #7eabff, #f2a33a, #ff7b7b' : '#2d6a4f, #1d4ed8, #e67700, #c92a2a' } },
      xyChart: { width: 760, height: 380 },
    });
    await document.fonts.ready;
    return (await mermaid.render(`diagram-${++count}`, source)).svg;
  });
  queue = job;
  return job;
}

export const diagramsDrawn = () => queue.catch(() => {});
