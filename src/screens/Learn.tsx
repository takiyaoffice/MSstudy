import { Icon } from '../components/Icon';
import { Bar, Button, Header, Screen } from '../components/ui';
import { FIELDS, FIELD_MAP, LESSONS, TERMS, lessonsOf, minutesOf } from '../data/learn';
import type { Lesson } from '../data/learn/types';
import { EXAM } from '../data/exam';
import { STATUS, checkRate, fieldSummary, fmtDay, learnSummary, needsReview, statusOf } from '../lib/learnStats';
import { useLearn, type LessonStat } from '../lib/learnStore';
import { go } from '../lib/router';

const TONE = { none: 'bg-track text-ink', doing: 'bg-soft text-brandink', done: 'bg-oksoft text-ok' };
export function StatusChip({ s }: { s?: LessonStat }) {
  const v = statusOf(s);
  return <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${TONE[v]}`}>{STATUS[v]}</span>;
}
/** 理解度チェックの結果。目安に届かないときは復習を勧める */
export function CheckNote({ s }: { s?: LessonStat }) {
  const r = checkRate(s);
  if (r === null) return null;
  return <span>チェック {r}%{needsReview(s) && <b className="ml-1.5 text-ng">復習がおすすめ</b>}</span>;
}
export const IMPORTANCE = { 3: '最重要', 2: '重要', 1: '基本' };

/** まだ終えていない最初のテーマ。すべて終えていれば最初に戻る */
const nextLesson = (done: (l: Lesson) => boolean) => LESSONS.find((l) => !done(l)) ?? LESSONS[0];

export function LearnTop() {
  const st = useLearn();
  const s = learnSummary(st);
  const next = s.recent.find((l) => st.lessons[l.id].st === 'doing') ?? nextLesson((l) => st.lessons[l.id]?.st === 'done');
  const started = s.recent.length > 0;
  return (
    <Screen tab="home">
      <Header title="基礎学習" onBack={() => go('home')} />
      <div className="px-4 pb-6">
        <p className="mt-2 text-sm leading-relaxed">SC-401の出題範囲を、初めての人にも分かる言葉と図で学ぶコースです。順番は自由で、問題演習とは別に進められます。</p>
        <section className="card mt-4 p-4">
          <h2 className="text-[15px] font-bold">全体の進捗</h2>
          <p className="my-1 text-[34px] font-bold leading-tight">{s.pct}<span className="ml-1 text-lg">%</span></p>
          <Bar value={s.pct} h="h-2" />
          <div className="mt-3 grid grid-cols-2 divide-x divide-line text-[13px]"><span>学習済み {s.done}/{s.total}テーマ</span><span className="pl-4">チェック正答率 {s.checked ? `${s.rate}%` : '—'}</span></div>
        </section>
        <Button className="mt-3 w-full" onClick={() => go(`lesson/${next.id}`)}><span className="truncate">{st.lessons[next.id]?.st === 'doing' ? '続ける:' : started ? '次のテーマ:' : '始める:'}{next.title}</span></Button>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Button kind="outline" onClick={() => go('learn-fields')}>分野から選ぶ</Button>
          <Button kind="outline" onClick={() => go('terms')}><Icon name="dict" size={19} className="mr-1.5" />用語辞典</Button>
        </div>
        <h2 className="mb-2 mt-6 text-[15px] font-bold">最近学習したテーマ</h2>
        {started ? <div className="card divide-y divide-line px-4">{s.recent.map((l) => (
          <button key={l.id} type="button" onClick={() => go(`lesson/${l.id}`)} className="flex min-h-14 w-full items-center gap-3 py-2 text-left"><span className="min-w-0 flex-1"><span className="block text-sm font-bold leading-snug">{l.title}</span><span className="text-xs text-sub">{fmtDay(st.lessons[l.id].at)}</span></span><StatusChip s={st.lessons[l.id]} /></button>))}</div>
          : <p className="card px-4 py-5 text-sm text-sub">まだありません。まずは「{LESSONS[0].title}」から始めると、全体の流れがつかめます。</p>}
        <h2 className="mb-2 mt-6 text-[15px] font-bold">分野別の進捗</h2>
        <div className="card divide-y divide-line px-4">{s.fields.map((f) => (
          <button key={f.id} type="button" onClick={() => go(`lessons/${f.id}`)} className="block min-h-14 w-full py-3 text-left"><span className="mb-1.5 flex justify-between gap-3 text-[13px]"><span className="font-bold leading-snug">{f.name}</span><span className="shrink-0 text-sub">{f.done}/{f.total}</span></span><Bar value={f.pct} /></button>))}</div>
        <p className="mt-4 text-xs leading-relaxed text-sub">用語 {TERMS.length}語を収録。分野は公式の試験ガイド({EXAM.guideDate}版)に合わせています。</p>
      </div>
    </Screen>
  );
}

export function LearnFields() {
  const st = useLearn();
  const row = (f: (typeof FIELDS)[number]) => {
    const s = fieldSummary(st, f.id);
    return (
      <button key={f.id} type="button" onClick={() => go(`lessons/${f.id}`)} className="card flex w-full items-center gap-4 px-4 py-3 text-left">
        <Icon name={f.icon} size={28} className="text-brandink" />
        <span className="min-w-0 flex-1"><span className="block text-[15px] font-bold leading-snug">{f.name}</span><span className="mt-1 block text-[13px] leading-snug text-sub">{f.about}</span><span className="my-1.5 flex justify-between text-[13px]"><span>{s.total}テーマ</span><span>学習済み {s.done}</span></span><Bar value={s.pct} /></span>
      </button>);
  };
  return (
    <Screen tab="home">
      <Header title="分野一覧" onBack={() => go('learn')} />
      <div className="px-4 pb-6">
        <h2 className="mb-2 mt-3 text-[13px] font-bold text-sub">はじめに</h2>{row(FIELDS[0])}
        {EXAM.domains.map((d) => <section key={d.id}><h2 className="mb-2 mt-5 flex justify-between gap-2 text-[13px] font-bold text-sub"><span>{d.name}</span><span className="shrink-0 font-normal">出題比率 {d.weight[0]}–{d.weight[1]}%</span></h2><div className="grid gap-2.5">{FIELDS.filter((f) => d.skills.some((s) => s.id === f.id)).map(row)}</div></section>)}
      </div>
    </Screen>
  );
}

export function LessonList({ field }: { field: string }) {
  const st = useLearn();
  const f = FIELD_MAP[field];
  if (!f) return <LearnFields />;
  return (
    <Screen tab="home">
      <Header title="学習テーマ" onBack={() => go('learn-fields')} />
      <div className="px-4 pb-6">
        <h2 className="mt-2 text-xl font-bold leading-snug">{f.name}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-sub">{f.about}</p>
        <div className="mt-4 grid gap-3">{lessonsOf(field).map((l, i) => {
          const s = st.lessons[l.id]; const v = statusOf(s);
          return (
            <section key={l.id} className="card p-4">
              <div className="flex items-start justify-between gap-3"><h3 className="text-[15px] font-bold leading-snug">{i + 1}. {l.title}</h3><StatusChip s={s} /></div>
              <p className="mt-1.5 text-[13px] leading-relaxed text-sub">{l.lead}</p>
              <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px]"><span>約{minutesOf(l)}分</span><span>重要度 <b className="text-brandink">{IMPORTANCE[l.importance]}</b></span><CheckNote s={s} /></p>
              <Button kind={v === 'done' ? 'outline' : 'primary'} className="mt-3 w-full" onClick={() => go(`lesson/${l.id}`)}>{{ none: '学習を始める', doing: '続きを学ぶ', done: 'もう一度読む' }[v]}</Button>
            </section>);
        })}</div>
        <p className="mt-4 text-xs leading-relaxed text-sub">重要度は、他のテーマの土台になるかどうかをもとにした本アプリ独自の目安で、公式の配点ではありません。</p>
      </div>
    </Screen>
  );
}
