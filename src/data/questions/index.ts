import type { Question } from '../types';
import { c, choice, match, x } from '../build';
// 動作確認用の仮問題(本番データで置き換える)
export const ALL: Question[] = Array.from({ length: 70 }, (_, i) => {
  const cat = ['classification', 'labels', 'platform', 'dlp', 'endpoint', 'retention', 'irm', 'alerts', 'ai'][i % 9];
  const m = { id: `T${i}`, cat, q: `仮の問題${i}です。次のうち正しいものはどれですか?`, prod: ['Microsoft Purview'], point: '仮', ref: ['labels' as const] };
  if (i % 3 === 0) return match(m, ['情報保護ラベル', '機密情報を分類し保護する', 'w1'], ['DLPポリシー', 'データの持ち出しを検出しブロックする', 'w2'], ['自動ラベル付け', '条件に一致した項目へ自動でラベルを付ける', 'w3'], ['暗号化', 'データを暗号化して不正アクセスを防ぐ', 'w4'], ['アクセス制御', 'ユーザーのアクセス権限を制御する', 'w5']);
  if (i % 3 === 1) return choice(m, c('正1', 'w'), c('正2', 'w'), x('誤1', 'w'), x('誤2', 'w'));
  return choice(m, c('正しい選択肢', 'w'), x('誤A', 'w'), x('誤B', 'w'), x('誤C', 'w'));
});
