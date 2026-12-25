// Types and loading for the files the viewer server provides.
import { createContext, useContext } from 'react';

export type Task = { id: string; text: string };
export type Stage = { stage: number; title: string; gate: string; track?: boolean; tasks: Task[] };
export type Plan = { stages: Stage[] };
export type Card = { id: string; topic: string; q: string; a: string };
export type Option = { text: string; right: boolean };
export type Question = { id: string; chapter: string; section: string; q: string; why: string; options: Option[] };
export type Attempt = { resource: string; skill: string; method: string; score: number; max: number; note: string; date: string; committedAnswer?: string };
export type State = {
  tasks: Record<string, string>;
  cards: Record<string, { box: number; due: string }>;
  quiz: Record<string, { right: boolean }>;
  tests: Record<string, { score: number; total: number; best: number; tries: number }>;
  scores: { id: string; score: number; max: number; date: string }[];
  attempts: Attempt[];
};
export type Content = { plan: Plan; cards: Card[]; questions: Question[]; testQuestions: Question[]; passMark: number };

export type Study = Content & {
  state: State;
  prep: (command: string, ...args: (string | number)[]) => Promise<void>;
  /** Shows a failed save or load at the top of the page. */
  report: (error: unknown) => void;
};

const json = async (url: string) => (await fetch(url)).json();

export async function loadState(): Promise<State> {
  return { quiz: {}, tests: {}, attempts: [], ...(await json('/state')) };
}

export async function loadContent(): Promise<Content> {
  const [plan, cards, questions, tests] = await Promise.all([json('/plan'), json('/cards'), json('/quiz'), json('/chapter-tests')]);
  return { plan, cards, questions, passMark: tests.passMark, testQuestions: tests.questions };
}

export async function sendPrep(command: string, args: (string | number)[]) {
  const res = await fetch('/prep', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ command, args }) });
  if (!res.ok) throw new Error(await res.text());
}

export const StudyContext = createContext<Study | null>(null);
export function useStudy() {
  const study = useContext(StudyContext);
  if (!study) throw new Error('No study data');
  return study;
}

const pad = (n: number) => String(n).padStart(2, '0');
export const isoDate = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const percent = (share: number) => `${Math.floor(share * 100)}%`;
export const rightCount = (state: State, list: Question[]) => list.filter((q) => state.quiz[q.id]?.right).length;
export const isDue = (state: State, card: Card) => !state.cards[card.id] || state.cards[card.id].due <= isoDate();
