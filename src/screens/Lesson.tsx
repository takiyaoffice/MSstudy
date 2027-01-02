import { useEffect, type ReactNode } from 'react';
import { Figure } from '../components/Figure';
import { LabView, PictureView } from '../components/Lab';
import { Icon } from '../components/Icon';
import { Rich, TermLink, TermProvider } from '../components/Rich';
import { Button, Header, Screen } from '../components/ui';
import { LABS, PICTURES } from '../data/learn/visuals';
import { COMPARISON_MAP, FIELD_MAP, LESSONS, LESSON_MAP, minutesOf } from '../data/learn';
import type { SectionId } from '../data/learn/types';
import type { Reference } from '../data/types';
import { openLesson, setDone, useLearn } from '../lib/learnStore';
import { go } from '../lib/router';
import { CheckNote, LearnFields, StatusChip } from './Learn';

export const SECTION: Record<SectionId, string> = { concept: '基本概念', how: '仕組み・構成', example: '具体的な利用例', setup: '設定・操作例', exam: '試験対策ポイント' };
const H2 = ({ id, n, children }: { id?: string; n: number; children: string }) => <h2 id={id} className="mb-3 mt-9 flex scroll-mt-20 items-center gap-2 border-t border-line pt-6 text-[17px] font-bold"><span className="grid size-6 place-items-center rounded-full bg-brand text-xs text-white">{n}</span>{children}</h2>;
const H3 = ({ children }: { children: ReactNode }) => <h3 className="mb-1.5 mt-5 text-[15px] font-bold text-brandink">{children}</h3>;
const List = ({ items }: { items: string[] }) => <Rich>{items.map((i) => `・${i}`).join('\n')}</Rich>;

export function RefList({ refs }: { refs: Reference[] }) {
  return <ul className="card divide-y divide-line px-3">{refs.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noreferrer" className="flex min-h-13 items-center gap-2 py-2"><span className="min-w-0 flex-1"><span className="block text-sm font-bold leading-snug text-brandink">{r.title}</span><span className="block text-xs text-sub">{r.checked} 確認</span></span><Icon name="link" size={17} className="text-sub" /></a></li>)}</ul>;
}

export function LessonScreen({ id, section }: { id: string; section: string }) {
  const l = LESSON_MAP[id];
  const s = useLearn().lessons[id];
  useEffect(() => { if (l) openLesson(id); }, [id, l]);
  useEffect(() => { if (section) document.getElementById(`s-${section}`)?.scrollIntoView(); }, [section]);
  if (!l) return <LearnFields />;
  const f = FIELD_MAP[l.field];
  const next = LESSONS[LESSONS.indexOf(l) + 1];
  const done = s?.st === 'done';
  return (
    <TermProvider>
      <Screen tab="home">
        <Header title={f.name} onBack={() => go(`lessons/${l.field}`)} />
        <article className="px-4 pb-8">
          <h1 className="mt-2 text-[22px] font-bold leading-snug">{l.title}</h1>
          <p className="mt-2 flex items-center gap-3 text-[13px] text-sub"><span>約{minutesOf(l)}分</span><StatusChip s={s} /><CheckNote s={s} /></p>
          <p className="mt-3 text-[15px] leading-[1.8]">{l.lead}</p>

          <H2 n={1}>このテーマで学ぶこと</H2>
          <List items={l.goals} />
          <H3>SC-401との関連</H3><Rich>{l.relation}</Rich>
          <p className="mt-3 text-xs text-sub">青い点線の用語は、タップすると説明が開きます。</p>

          <H2 id="s-concept" n={2}>{SECTION.concept}</H2>
          <div className="mb-6"><PictureView p={PICTURES[id]} /></div>
          {l.concept.map((c, i) => <section key={c.h} className={i ? 'mt-6' : ''}><h3 className="mb-1.5 text-[15px] font-bold text-brandink">{c.h}</h3><Rich>{c.body}</Rich></section>)}
          {l.official && <div className="mt-6 rounded-xl border border-line p-4">
            <h3 className="text-[15px] font-bold">公式の説明と比べる</h3>
            <dl className="mt-2 grid gap-3 text-sm leading-relaxed">
              <div><dt className="text-xs font-bold text-brandink">このアプリの説明</dt><dd>{l.official.plain}</dd></div>
              <div><dt className="text-xs font-bold text-brandink">Microsoft公式の説明(原文の引用)</dt><dd lang="en"><q>{l.official.quote}</q></dd><dd className="mt-0.5 text-xs text-sub">出典:{l.official.ref.title}</dd></div>
              <div><dt className="text-xs font-bold text-brandink">対応関係と補足</dt><dd>{l.official.note}</dd></div>
            </dl></div>}

          <H2 id="s-how" n={3}>{SECTION.how}</H2>
          <Rich>{l.how}</Rich>
          <div className="mt-4 grid gap-4">{l.figures.map((x) => <Figure key={x.title} f={x} />)}</div>
          <H3>動かして確かめる</H3>
          <LabView key={id} lab={LABS[id]} />

          <H2 id="s-example" n={4}>{SECTION.example}</H2>
          <div className="card p-4"><h3 className="mb-2 text-[15px] font-bold">{l.example.title}</h3><Rich>{l.example.body}</Rich><p className="mb-1 mt-4 text-[13px] font-bold text-ok">結果</p><Rich>{l.example.result}</Rich></div>
          <p className="mt-2 text-xs text-sub">理解のために作成した架空の例です。</p>

          <H2 id="s-setup" n={5}>{SECTION.setup}</H2>
          <h3 className="mb-1.5 text-[15px] font-bold text-brandink">目的</h3><Rich>{l.setup.aim}</Rich>
          <H3>設定する場所</H3>
          <ol className="flex flex-wrap items-center gap-x-1 gap-y-1.5 text-[13px]">{l.setup.where.map((w, i) => <li key={i} className="flex items-center gap-1">{i > 0 && <Icon name="next" size={14} className="text-sub" />}<span className="rounded-md bg-soft px-2 py-1">{w}</span></li>)}</ol>
          <H3>設定する項目と意味</H3>
          <dl className="card divide-y divide-line px-4">{l.setup.items.map((i) => <div key={i.name} className="py-3"><dt className="text-sm font-bold [overflow-wrap:anywhere]">{i.name}</dt><dd className="mt-0.5"><Rich className="text-sm">{i.mean}</Rich></dd></div>)}</dl>
          <H3>設定した後の動き</H3><Rich>{l.setup.after}</Rich>
          <p className="mt-2 text-xs leading-relaxed text-sub">画面の名称は、確認日時点の公式ドキュメント(英語表記)に基づきます。契約や更新により、表示が異なる場合があります。</p>

          <H2 id="s-exam" n={6}>{SECTION.exam}</H2>
          <h3 className="mb-2 text-[15px] font-bold text-brandink">重要な用語</h3>
          <p className="flex flex-wrap gap-x-4 gap-y-2.5 text-[15px]">{l.exam.terms.map((t) => <TermLink key={t} id={t} />)}</p>
          <H3>混同しやすい機能</H3><List items={l.exam.confuse} />
          {l.compare.length > 0 && <div className="mt-3 grid gap-2">{l.compare.map((c) => <button key={c} type="button" onClick={() => go(`compare/${c}`)} className="flex min-h-12 items-center gap-2 rounded-lg border border-softline bg-soft px-3 py-2 text-left text-sm font-bold text-brandink"><Icon name="swap" size={18} /><span className="flex-1">比較表:{COMPARISON_MAP[c].title}</span><Icon name="next" size={16} /></button>)}</div>}
          <H3>判断のポイント</H3><List items={l.exam.judge} />
          <H3>覚えておきたい仕様</H3><List items={l.exam.spec} />
          <p className="mt-3 text-xs leading-relaxed text-sub">公式の出題範囲とドキュメントをもとに、本アプリが独自に整理したものです。実際の出題を予測・保証するものではありません。</p>

          <H2 n={7}>Microsoft Learnで確認する</H2>
          <RefList refs={l.refs} />
          <p className="mt-2 text-xs text-sub">関連する試験分野:{f.domain ? `${f.domain} / ${f.name}` : '全分野'}</p>

          <section className="mt-8 rounded-xl bg-soft p-4">
            <h2 className="text-[17px] font-bold">理解度チェック</h2>
            <p className="mt-1 text-sm">全{l.check.length}問。答えるたびに、理由まで確認できます。</p>
            <Button className="mt-3 w-full" onClick={() => go(`check/${id}`)}>理解度チェックに進む</Button>
            <Button kind="outline" className="mt-2 w-full" onClick={() => setDone(id, !done)}>{done ? '学習中に戻す' : '学習済みにする'}</Button>
          </section>
          {next && <button type="button" onClick={() => go(`lesson/${next.id}`)} className="card mt-4 flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left"><span className="min-w-0 flex-1"><span className="block text-xs text-sub">次のテーマ</span><span className="block text-[15px] font-bold leading-snug">{next.title}</span></span><Icon name="next" size={18} className="text-sub" /></button>}
        </article>
      </Screen>
    </TermProvider>
  );
}
