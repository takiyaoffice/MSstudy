import type { ReactNode } from 'react';
const P: Record<string, ReactNode> = {
  home: <path d="M3 11.5 12 4l9 7.5M5.5 10v10h4.5v-6h4v6h4.5V10" />,
  record: <><rect x="4" y="4" width="16" height="16" rx="2.5" /><path d="m9 15 .6-2.6L15 7l2 2-5.4 5.4L9 15Z" /></>,
  stats: <path d="M5 20v-6M10 20V9M15 20v-9M20 20V4" strokeWidth="2.6" />,
  gear: <><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8 14 5.3l3.100-.7.900 3 3 1-.8 3.100.8 3.100-3 1-.9 3-3.100-.7L12 21.200l-2-2.500-3.100.7-.9-3-3-1 .8-3.100L3 9.200l3-1 .9-3 3.100.7Z" /></>,
  back: <path d="m15 5-7 7 7 7" />, arrow: <path d="M20 12H4m7-7-7 7 7 7" />, next: <path d="m9 5 7 7-7 7" />,
  more: <><circle cx="5" cy="12" r="1.300" fill="currentColor" /><circle cx="12" cy="12" r="1.300" fill="currentColor" /><circle cx="19" cy="12" r="1.300" fill="currentColor" /></>,
  bookmark: <path d="M6 3.500h12V21l-6-4.500L6 21Z" />,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 2.500V7M16 2.500V7" /><path d="M7 13.500h2M11 13.500h2M15 13.500h2M7 17.300h2M11 17.300h2" strokeWidth="2.200" /></>,
  people: <><circle cx="12" cy="6" r="3" /><circle cx="5.500" cy="9.500" r="2" /><circle cx="18.500" cy="9.500" r="2" /><path d="M8 20v-6a4 4 0 0 1 8 0v6ZM3 18v-2.500A2.500 2.500 0 0 1 5.500 13M21 18v-2.500a2.500 2.500 0 0 0-2.500-2.500" /></>,
  box: <path d="m12 3 8.500 4.500v9L12 21l-8.500-4.500v-9ZM3.500 7.500 12 12l8.500-4.500M12 12v9" />,
  clip: <><rect x="5" y="4.500" width="14" height="16.500" rx="2" /><path d="M9 3h6v3.500H9ZM9 11h6M9 15h4" /></>,
  check: <><rect x="4" y="4" width="16" height="16" rx="2.500" /><path d="m8 12 3 3 5-6" /></>,
  audit: <><path d="M19 11V5.500A1.500 1.500 0 0 0 17.500 4h-12A1.500 1.500 0 0 0 4 5.500v13A1.500 1.500 0 0 0 5.500 20H11M8 8.500h7M8 12h4" /><circle cx="16" cy="16" r="3.500" /><path d="m18.700 18.700 2.600 2.600" /></>,
  book: <path d="M12 6.500C10 5 7 4.500 3.500 4.500v13.500c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500ZM12 6.500V20" />,
  dict: <><path d="M6 3.500h12.500v17H6a1.800 1.800 0 0 1-1.800-1.800V5.300A1.800 1.800 0 0 1 6 3.500ZM4.500 17.500H18.500" /><path d="m9 13.500 2.500-6.500 2.500 6.500M9.900 11.300h3.200" /></>,
  search: <><circle cx="10.500" cy="10.500" r="6" /><path d="m15 15 5.500 5.500" /></>,
  map: <path d="m3.500 6.500 5.500-2.500 6 2.500 5.500-2.500v13.500L15 20l-6-2.500L3.500 20ZM9 4v13.500M15 6.500V20" />,
  swap: <path d="M4 8.500h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4" />,
  list: <path d="M9 6h12M9 12h12M9 18h12M4 6h.010M4 12h.010M4 18h.010" strokeWidth="2.400" />,
  shield: <path d="M12 3 4.500 6v5.500c0 4.500 3 8 7.500 9.500 4.500-1.500 7.500-5 7.500-9.500V6ZM8.700 12l2.300 2.300 4.300-4.600" />,
  monitor: <><rect x="3" y="4.500" width="18" height="12" rx="2" /><path d="M8.500 20.500h7M12 16.500v4" /></>,
  spark: <path d="M11 4c.8 5 2.200 6.500 7 7.500-4.800 1-6.200 2.500-7 7.500-.8-5-2.200-6.500-7-7.500 4.800-1 6.200-2.500 7-7.500ZM19 3v4M17 5h4" />,
  headset: <path d="M4 14v-2a8 8 0 0 1 16 0v2M4 13.500h3v5H5.500A1.500 1.500 0 0 1 4 17ZM20 13.500h-3v5h1.500A1.500 1.500 0 0 0 20 17Z" />,
  heart: <path d="M12 20S4 15 4 9.300A4.200 4.200 0 0 1 12 7.500a4.200 4.200 0 0 1 8 1.800C20 15 12 20 12 20ZM8 11.500h2l1.500-2 2 4 1-2H17" />,
  clock: <><circle cx="12" cy="12" r="8.500" /><path d="M12 7v5l3.500 2" /></>,
  cards: <><rect x="8" y="3.500" width="12.500" height="12.500" rx="2" /><path d="M8 8H5.500a2 2 0 0 0-2 2v8.500a2 2 0 0 0 2 2H14a2 2 0 0 0 2-2V16" /></>,
  db: <><ellipse cx="12" cy="5.500" rx="7.500" ry="2.800" /><path d="M4.500 5.500v13c0 1.500 3.400 2.800 7.500 2.800s7.500-1.300 7.500-2.800v-13M4.500 12c0 1.500 3.400 2.800 7.500 2.800s7.500-1.300 7.500-2.800" /></>,
  warn: <><path d="M12 3.500 22 20.500H2Z" fill="var(--c-warn)" stroke="var(--c-warn)" /><path d="M12 9.500v5M12 17.500v.010" stroke="#fff" strokeWidth="2.200" /></>,
  sound: <path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" />,
  moon: <path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500Z" fill="currentColor" />,
  info: <><circle cx="12" cy="12" r="8.500" /><path d="M12 11v5M12 8v.010" strokeWidth="2.200" /></>,
  link: <path d="M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9" />,
  x: <path d="M6 6l12 12M18 6 6 18" />, tick: <path d="m5 12.500 4.500 4.500L19 7.500" />,
  medal: <><circle cx="12" cy="15" r="5.500" /><path d="m8.500 10.500-4-7h5l2.500 5 2.500-5h5l-4 7" /></>,
};
export type IconName = keyof typeof P;
export function Icon({ name, size = 22, fill, className }: { name: IconName; size?: number; fill?: boolean; className?: string }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.700" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className ?? ''}`}>{P[name]}</svg>
  );
}
