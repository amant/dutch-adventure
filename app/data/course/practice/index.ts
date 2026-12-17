import { a1Practice } from './a1';
import { a2Practice } from './a2';
import { b1Practice } from './b1';
import { b2Practice } from './b2';

export const coursePractice = [...a1Practice, ...a2Practice, ...b1Practice, ...b2Practice];
export const practiceByChapter = new Map(coursePractice.map((set) => [set.chapter, set]));
