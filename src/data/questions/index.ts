import type { Question } from '../types';
import classification from './classification';
import classification2 from './classification2';
import labels from './labels';
import labels2 from './labels2';
import platform from './platform';
import platform2 from './platform2';
import dlp from './dlp';
import dlp2 from './dlp2';
import endpoint from './endpoint';
import endpoint2 from './endpoint2';
import retention from './retention';
import retention2 from './retention2';
import irm from './irm';
import irm2 from './irm2';
import alerts from './alerts';
import alerts2 from './alerts2';
import ai from './ai';
import ai2 from './ai2';
import cases from './case';

export const ALL: Question[] = [
  ...classification, ...classification2, ...labels, ...labels2, ...platform, ...platform2, ...dlp, ...dlp2, ...endpoint, ...endpoint2,
  ...retention, ...retention2, ...irm, ...irm2, ...alerts, ...alerts2, ...ai, ...ai2, ...cases,
];
