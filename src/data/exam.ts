/**
 * 試験ガイドの改訂はこのファイルだけで反映できる(問題側は Skill.id を参照)。
 * 出典: https://learn.microsoft.com/credentials/certifications/resources/study-guides/sc-401
 */
export interface Skill { id: string; name: string; icon: 'people' | 'box' | 'clip' | 'check' | 'audit' | 'list' | 'shield' | 'monitor' | 'spark' }
export interface Domain { id: string; name: string; weight: [min: number, max: number]; skills: Skill[] }

export const EXAM = {
  code: 'SC-401',
  title: 'Administering Information Security in Microsoft 365',
  guideDate: '2026-10-28',
  checkedAt: '2026-12-29',
  passingScore: 700,
  guideUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/sc-401',
  practiceSize: 10,
  /** minutes は公式の試験時間。questions は公式に固定値の公表がないため本アプリの設定値 */
  mock: { questions: 60, minutes: 100 },
  domains: [
    { id: 'ip', name: '情報保護の実装', weight: [30, 35], skills: [
      { id: 'classification', name: 'データ分類', icon: 'people' },
      { id: 'labels', name: '秘密度ラベル', icon: 'box' },
      { id: 'platform', name: 'Windows・ファイル共有・Exchangeの保護', icon: 'clip' },
    ] },
    { id: 'dlp', name: 'DLPと保持の実装', weight: [30, 35], skills: [
      { id: 'dlp', name: 'データ損失防止(DLP)', icon: 'shield' },
      { id: 'endpoint', name: 'エンドポイントDLP', icon: 'monitor' },
      { id: 'retention', name: '保持・ライフサイクル管理', icon: 'check' },
    ] },
    { id: 'risk', name: 'リスク・アラート・アクティビティの管理', weight: [30, 35], skills: [
      { id: 'irm', name: 'インサイダーリスク管理', icon: 'people' },
      { id: 'alerts', name: '監査・アラート・調査', icon: 'audit' },
      { id: 'ai', name: 'AIサービスのデータ保護', icon: 'spark' },
    ] },
  ] as Domain[],
};
export const SKILLS = EXAM.domains.flatMap((d) => d.skills);
export const skillName = (id: string) => SKILLS.find((s) => s.id === id)?.name ?? id;
