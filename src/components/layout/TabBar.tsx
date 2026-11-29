import { useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

interface Tab {
  label: string;
  icon: string; // SVG path data (24 x 24, stroke icon)
  href?: string; // no href = opens the full menu
}

const ICONS = {
  home: 'M4 4h6v8H4zM14 4h6v4h-6zM14 12h6v8h-6zM4 16h6v4H4z',
  students: 'M2 9l10-5 10 5-10 5zM6 11.5V16c3 3 9 3 12 0v-4.500M22 9v6',
  dorms: 'M3 20V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14M3 12h18M3 17h18M7 12V9h4v3M13 12V9h4v3',
  reports: 'M4 4v16h16M9 16v-4M13 16V8M17 16v-7',
  more: 'M4 4h6v6H4zM14 4h6v6h-6zM14 14h6v6h-6zM4 14h6v6H4z',
  marks: 'M8 4h8v3H8zM6 5.5V21h12V5.5M9 12h6M9 16h4',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14.2c2.2.6 3.5 2.6 3.5 5.8',
  letters: 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7',
  unlock: 'M5 11h14v10H5zM8 11V8a4 4 0 0 1 7.5-2',
  chat: 'M4 5h16v11H9l-5 4z',
  sms: 'M3 11v3l12 5V6zM15 9a3 3 0 0 1 0 6M6 15v4',
};

const HOME: Tab = { label: 'Home', icon: ICONS.home, href: '/dashboard' };
const MORE: Tab = { label: 'More', icon: ICONS.more };

const HEAD_TABS: Tab[] = [
  HOME,
  { label: 'Teachers', icon: ICONS.users, href: '/teachers' },
  { label: 'Unlocks', icon: ICONS.unlock, href: '/unlock-requests' },
  { label: 'Reports', icon: ICONS.reports, href: '/reports' },
  MORE,
];

const TABS_BY_ROLE: Record<string, Tab[]> = {
  admin: [
    HOME,
    { label: 'Students', icon: ICONS.students, href: '/students' },
    { label: 'Dorms', icon: ICONS.dorms, href: '/dormitories' },
    { label: 'Reports', icon: ICONS.reports, href: '/reports' },
    MORE,
  ],
  teacher: [
    HOME,
    { label: 'Marks', icon: ICONS.marks, href: '/marks-entry' },
    { label: 'Class', icon: ICONS.users, href: '/my-class-students' },
    { label: 'Letters', icon: ICONS.letters, href: '/performance-letters' },
    MORE,
  ],
  parent: [HOME, { label: 'Feedback', icon: ICONS.chat, href: '/feedback' }, MORE],
  secretary: [
    HOME,
    { label: 'Students', icon: ICONS.students, href: '/students' },
    { label: 'Dorms', icon: ICONS.dorms, href: '/dormitories' },
    { label: 'Feedback', icon: ICONS.chat, href: '/feedback' },
    MORE,
  ],
  accountant: [
    HOME,
    { label: 'Dorms', icon: ICONS.dorms, href: '/dormitories' },
    { label: 'SMS', icon: ICONS.sms, href: '/marketing' },
    { label: 'Feedback', icon: ICONS.chat, href: '/feedback' },
    MORE,
  ],
  head_nursery: HEAD_TABS,
  head_primary: HEAD_TABS,
  head_secondary: HEAD_TABS,
};

const BAR_H = 76;
const PAD = 23;
const EASE = 'cubic-bezier(.6,0,.2,1)';
const INK = '#08231e';

/** Floating bottom navigation: teal bar with a moving notch and an orange bubble. */
export function BottomNav() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const tabs = TABS_BY_ROLE[user?.role || ''] || [HOME, MORE];
  const n = tabs.length;

  const navRef = useRef<HTMLElement>(null);
  const [W, setW] = useState(366);
  useLayoutEffect(() => {
    const el = navRef.current;
    if (!el) return;
    const update = () => setW(Math.round(el.getBoundingClientRect().width) || 366);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Active tab = the one matching the route; pages that are not in the bar highlight "More".
  let active = tabs.findIndex((t) => t.href && pathname === t.href);
  if (active < 0) active = n - 1;

  const slot = (W - PAD * 2) / n;
  const c = PAD + slot * active + slot / 2;
  const shape =
    `path('M0 12 Q0 0 12 0 L${c - 43} 0 C${c - 31} 0 ${c - 33} 41 ${c} 41 C${c + 33} 41 ${c + 31} 0 ${c + 43} 0 ` +
    `L${W - 12} 0 Q${W} 0 ${W} 12 L${W} ${BAR_H - 22} Q${W} ${BAR_H} ${W - 22} ${BAR_H} L22 ${BAR_H} Q0 ${BAR_H} 0 ${BAR_H - 22} Z')`;

  const pick = (t: Tab) => {
    if (t.href) navigate(t.href);
    else window.dispatchEvent(new Event('das:toggle-menu'));
  };

  return (
    <nav
      ref={navRef}
      aria-label="Main menu"
      className="lg:hidden"
      style={{
        position: 'fixed',
        left: 12,
        right: 12,
        bottom: 'max(14px, env(safe-area-inset-bottom))',
        height: BAR_H,
        maxWidth: 520,
        margin: '0 auto',
        zIndex: 30,
      }}
    >
      <div style={{ position: 'absolute', inset: 0, filter: 'drop-shadow(0 10px 14px rgba(15,46,41,.28))' }}>
        <div
          style={{
            width: W,
            height: BAR_H,
            background: '#63B3A1',
            clipPath: shape,
            transition: `clip-path .55s ${EASE}`,
          }}
        />
      </div>

      {/* orange bubble that follows the active tab */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 0,
          top: -18,
          width: 52,
          height: 52,
          borderRadius: '50%',
          background: '#FF8A1F',
          boxShadow: '0 6px 14px rgba(194,90,0,.35)',
          transform: `translateX(${c - 26}px)`,
          transition: `transform .55s ${EASE}`,
          pointerEvents: 'none',
          zIndex: 2,
        }}
      >
        {tabs.map((t, i) => {
          const on = i === active;
          return (
            <svg
              key={t.label}
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke={INK}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{
                position: 'absolute',
                left: 13,
                top: 13,
                opacity: on ? 1 : 0,
                transform: `scale(${on ? 1 : 0.4}) rotate(${on ? 0 : -90}deg)`,
                transition: 'opacity .3s ease .12s, transform .45s ease .1s',
              }}
            >
              <path d={t.icon} />
            </svg>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          left: PAD,
          top: 0,
          width: W - PAD * 2,
          height: BAR_H,
          display: 'grid',
          gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
        }}
      >
        {tabs.map((t, i) => {
          const on = i === active;
          return (
            <button
              key={t.label}
              type="button"
              onClick={() => pick(t)}
              aria-current={on ? 'page' : undefined}
              aria-label={t.label}
              style={{
                position: 'relative',
                height: BAR_H,
                padding: 0,
                border: 0,
                background: 'transparent',
                color: INK,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              <svg
                aria-hidden="true"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke={INK}
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  position: 'absolute',
                  left: 'calc(50% - 12px)',
                  top: 18,
                  opacity: on ? 0 : 1,
                  transform: `translateY(${on ? -14 : 0}px)`,
                  transition: 'opacity .3s ease, transform .4s ease',
                }}
              >
                <path d={t.icon} />
              </svg>
              <span
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: 50,
                  fontSize: 11.5,
                  fontWeight: on ? 800 : 600,
                  textAlign: 'center',
                }}
              >
                {t.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
