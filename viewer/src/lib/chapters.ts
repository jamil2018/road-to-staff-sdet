export type Area = 'people' | 'code' | 'test' | 'platform';
export type Chapter = [file: string, title: string, area: Area];

export const CHAPTERS: Chapter[] = [
  ['01-role-and-interviews', 'Role and interviews', 'people'], ['02-javascript-typescript', 'JavaScript and TypeScript', 'code'],
  ['03-algorithms', 'Algorithms', 'code'], ['04-testing-fundamentals', 'Testing and strategy', 'test'],
  ['05-ui-automation', 'UI automation', 'test'], ['06-framework-architecture', 'Framework and flakiness', 'test'],
  ['07-api-and-data-testing', 'API, data, events', 'test'], ['08-cicd-and-git', 'CI/CD and Git', 'platform'],
  ['09-linux-networking-containers', 'Linux, network, containers', 'platform'], ['10-aws', 'AWS', 'platform'],
  ['11-system-design', 'System design', 'platform'], ['12-performance-reliability', 'Performance, reliability', 'platform'],
  ['13-security-a11y-mobile', 'Security, a11y, mobile', 'test'], ['14-ai-engineering-and-testing', 'AI engineering', 'code'],
  ['15-staff-behavioral', 'Staff behavioral', 'people'], ['16-job-search', 'Job search', 'people'],
];
export const DEEP: Chapter[] = [
  ['deep-01-runtime-and-types', 'Runtime and types', 'code'], ['deep-02-algorithm-reasoning', 'Algorithm reasoning', 'code'],
  ['deep-03-test-strategy-cases', 'Test strategy cases', 'test'], ['deep-04-browser-automation-internals', 'Browser automation internals', 'test'],
  ['deep-05-flakiness-and-statistics', 'Flakiness and statistics', 'test'], ['deep-06-data-and-distributed-systems', 'Data, distributed systems', 'platform'],
  ['deep-07-delivery-and-containers', 'Delivery and containers', 'platform'], ['deep-08-aws-in-practice', 'AWS in practice', 'platform'],
  ['deep-09-system-design-worked', 'System designs, worked', 'platform'], ['deep-10-performance-and-incidents', 'Performance, incidents', 'platform'],
  ['deep-11-agents-and-evals', 'Agents and evals', 'code'], ['deep-12-staff-scenarios', 'Staff scenarios', 'people'],
];
export const ALGO: Chapter[] = [
  ['algo-01-big-tech-method', 'The round and the method', 'code'], ['algo-02-arrays-strings', 'Arrays, strings', 'code'],
  ['algo-03-lists-stacks-queues', 'Lists, stacks, queues', 'code'], ['algo-04-search-sort-heaps', 'Search, sorting, heaps', 'code'],
  ['algo-05-trees-tries', 'Trees, tries', 'code'], ['algo-06-graphs', 'Graphs', 'code'],
  ['algo-07-dynamic-programming', 'Dynamic programming', 'code'], ['algo-08-backtracking-greedy-bits', 'Backtracking, greedy, bits', 'code'],
];
export const GROUPS = [
  { label: 'Guide', chapters: CHAPTERS },
  { label: 'Deep dives', chapters: DEEP },
  { label: 'Algorithms (big tech)', chapters: ALGO },
];
export const OTHER: [file: string, title: string][] = [
  ['exams/exam-1', 'Exam 1'], ['exams/exam-2', 'Exam 2'], ['exams/mock-interviews', 'Mock interviews'],
  ['lab/README', 'Buggy shop lab'], ['stories/story-bank', 'Story bank'],
];
export const AREA_DOT: Record<Area, string> = { people: 'bg-orange-500', code: 'bg-blue-500', test: 'bg-emerald-500', platform: 'bg-violet-500' };
export const findChapter = (file: string) => GROUPS.flatMap((g) => g.chapters).find(([f]) => `guide/${f}` === file);
