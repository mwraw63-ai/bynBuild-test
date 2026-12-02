import { Question } from '../shared/models/types';
import { QUESTIONS_PART_1 } from './questionsBankPart1';
import { QUESTIONS_PART_2 } from './questionsBankPart2';
import { QUESTIONS_PART_3 } from './questionsBankPart3';

export const QUESTIONS_BANK: Question[] = [
  ...QUESTIONS_PART_1,
  ...QUESTIONS_PART_2,
  ...QUESTIONS_PART_3,
];

export function getQuestionsByLevel(levelId: string): Question[] {
  return QUESTIONS_BANK.filter((q) => q.levelId === levelId);
}

export function getQuestionById(questionId: string): Question | undefined {
  return QUESTIONS_BANK.find((q) => q.id === questionId);
}
