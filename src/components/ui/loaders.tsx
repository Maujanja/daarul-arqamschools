import { CSSProperties } from 'react';
import './loaders.css';

/* Base design size of every loader (px). The wrapper scales it to `size`. */
const BASE = { ring: 48, pie: 48, balls: 50, ripple: 48, gring: 40 } as const;

type Kind = keyof typeof BASE;

interface LoaderProps {
  /** Rendered size in px (default 24). */
  size?: number;
  className?: string;
  style?: CSSProperties;
  label?: string;
}

function make(kind: Kind, cls: string) {
  return function Loader({ size = 24, className = '', style, label = 'Loading' }: LoaderProps) {
    const k = size / BASE[kind];
    return (
      <span
        role="status"
        aria-label={label}
        className={`ld ${className}`.trim()}
        style={{ width: size, height: size, ['--k' as string]: k, ...style }}
      >
        <i className={cls} />
      </span>
    );
  };
}

/** Part 1 #3: dashed ring with an arrow head. Used on the Login button. */
export const RingArrowLoader = make('ring', 'ld-ring-arrow');
/** Part 1 #4: pie that fills up. Used when a whole page is loading. */
export const PieLoader = make('pie', 'ld-pie');
/** Part 1 #5: four balls swapping places. Used for page sections and lists. */
export const BallsLoader = make('balls', 'ld-balls');
/** Part 2 #3: ripple. Used in dialogs and small sections. */
export const RippleLoader = make('ripple', 'ld-ripple');
/** Part 2 #4: gradient ring. Used in buttons and inline actions. */
export const GradientRingLoader = make('gring', 'ld-gring');

/** Full-screen loader for pages / route changes / checking the session. */
export function PageLoader({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-background text-primary">
      <PieLoader size={56} />
      <p className="text-sm font-semibold text-muted-foreground">{text}</p>
    </div>
  );
}

/* ---------------------------------------------------------------------------
   Drop-in replacement for lucide's <Loader2 />.
   The loader is chosen from the size in the className (w-4, w-6, w-8, w-10...):
     up to 20px  -> gradient ring (buttons, inline actions)
     24px        -> ripple        (dialogs, small sections)
     32px        -> balls         (lists and page sections)
     40px+       -> pie           (whole-page loading)
   ------------------------------------------------------------------------ */
interface Loader2Props {
  className?: string;
  style?: CSSProperties;
  size?: number | string;
  strokeWidth?: number | string;
  color?: string;
  [key: string]: unknown;
}

const sizeFromClass = (cls: string): number | null => {
  const m = cls.match(/(?:^|\s)(?:w|h|size)-(\d+(?:\.\d+)?)(?=\s|$)/);
  return m ? Number(m[1]) * 4 : null;
};

export function Loader2({ className = '', style, size }: Loader2Props) {
  const px = (typeof size === 'number' ? size : null) ?? sizeFromClass(className) ?? 24;
  const clean = className
    .replace(/(?:^|\s)animate-spin(?=\s|$)/g, ' ')
    .replace(/(?:^|\s)(?:w|h|size)-\d+(?:\.\d+)?(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const common = { className: clean, style };
  if (px <= 20) return <GradientRingLoader size={px} {...common} />;
  if (px <= 28) return <RippleLoader size={px} {...common} />;
  if (px <= 36) return <BallsLoader size={px} {...common} />;
  return <PieLoader size={px} {...common} />;
}
