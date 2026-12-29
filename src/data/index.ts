import type { Question } from './types';
import { ALL } from './questions';
export const QUESTIONS: Question[] = ALL;
export const QUESTION_MAP: Record<string, Question> = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]));
