import type { Reference } from './types';
const L = 'https://learn.microsoft.com/en-us/';
const r = (title: string, path: string, checked = '2026-12-29'): Reference => ({ title, url: L + path, checked });
export const REFS = {
  labels: r('秘密度ラベルの概要', 'purview/sensitivity-labels'),
  guide: r('SC-401 試験ガイド', 'credentials/certifications/resources/study-guides/sc-401'),
};
export type RefKey = keyof typeof REFS;
