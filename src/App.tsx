import { useEffect } from 'react';
import { useRoute } from './lib/router';
import { useStore } from './lib/store';
import { Fields } from './screens/Fields';
import { Home } from './screens/Home';
import { CheckScreen } from './screens/Check';
import { LearnFields, LearnTop, LessonList } from './screens/Learn';
import { LessonScreen } from './screens/Lesson';
import { Mock } from './screens/Mock';
import { Play } from './screens/Play';
import { Record } from './screens/Record';
import { ResultScreen } from './screens/Result';
import { QuestionDetail, QuestionList, Review } from './screens/Review';
import { Settings } from './screens/Settings';
import { Stats } from './screens/Stats';
import { CompareDetail, TermDetail, TermList } from './screens/Terms';

export function App() {
  const { settings: { theme } } = useStore();
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && mq.matches);
      document.documentElement.classList.toggle('dark', dark);
      document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#10161f' : '#ffffff');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);
  const [page, a = '', b = ''] = useRoute();
  switch (page) {
    case 'fields': return <Fields />;
    case 'practice': return <Play key="p" kind="practice" />;
    case 'exam': return <Play key="m" kind="mock" />;
    case 'result': return <ResultScreen key={a} id={a} />;
    case 'review': return <Review key={a} id={a} index={Number(b) || 0} />;
    case 'wrong': return <QuestionList key="w" kind="wrong" />;
    case 'bookmarks': return <QuestionList key="b" kind="bookmarks" />;
    case 'question': return <QuestionDetail key={b} from={a} id={b} />;
    case 'mock': return <Mock />;
    case 'record': return <Record />;
    case 'stats': return <Stats />;
    case 'settings': return <Settings />;
    case 'learn': return <LearnTop />;
    case 'learn-fields': return <LearnFields />;
    case 'lessons': return <LessonList key={a} field={a} />;
    case 'lesson': return <LessonScreen key={a} id={a} section={b} />;
    case 'check': return <CheckScreen key={a} id={a} />;
    case 'terms': return <TermList />;
    case 'term': return <TermDetail key={a} id={a} />;
    case 'compare': return <CompareDetail key={a} id={a} />;
    default: return <Home />;
  }
}
