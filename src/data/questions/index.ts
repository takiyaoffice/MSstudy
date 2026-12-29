import type { Question } from '../types';
import classification from './classification';
import labels from './labels';
import platform from './platform';
import dlp from './dlp';
import endpoint from './endpoint';
import retention from './retention';
import irm from './irm';
import alerts from './alerts';
import ai from './ai';
import cases from './case';

export const ALL: Question[] = [
  ...classification, ...labels, ...platform, ...dlp, ...endpoint,
  ...retention, ...irm, ...alerts, ...ai, ...cases,
];
