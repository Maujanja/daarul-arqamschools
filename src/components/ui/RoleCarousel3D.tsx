import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, KeyRound, LucideIcon } from 'lucide-react';

export interface CarouselRole {
  id: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  count: number;
  /** Card gradient (light -> dark), taken from the app's brand colours */
  from: string;
  via: string;
  to: string;
  /** Accent colour used for glow, avatars and buttons */
  solid: string;
  /** Soft tinted backgrounds for the list that opens from the card */
  tint: string;
  tint2: string;
}

interface Props {
  roles: CarouselRole[];
  onOpen: (id: string) => void;
}

/** 3D rotating cards: drag / swipe / wheel / arrow keys; front card opens on click. */
export function RoleCarousel3D({ roles, onOpen }: Props) {
  const n = roles.length;
  const theta = 360 / n;
  const [active, setActive] = useState(0);
  const [small, setSmall] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const s = useRef({ current: 0, target: 0, velocity: 0, dragging: false, wasDragged: false, lastX: 0, lastT: 0, active: 0, wheel: 0 as unknown as number });

  const radius = small ? 215 : 280;

  useEffect(() => {
    const onResize = () => setSmall(window.innerWidth < 640);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // physics loop
  useEffect(() => {
    const st = s.current;
    let raf = 0;
    const loop = () => {
      if (!st.dragging) {
        if (Math.abs(st.velocity) > 0.05) {
          st.target += st.velocity;
          st.velocity *= 0.92;
          if (Math.abs(st.velocity) <= 0.35) {
            st.velocity = 0;
            st.target = Math.round(st.target / theta) * theta;
          }
        }
        const diff = st.target - st.current;
        st.current += diff * 0.14;
        if (Math.abs(diff) < 0.01) st.current = st.target;
      } else {
        st.current += (st.target - st.current) * 0.45;
      }
      if (carouselRef.current) carouselRef.current.style.transform = `rotateY(${st.current.toFixed(3)}deg)`;
      const step = Math.round(st.current / theta);
      let idx = -step % n;
      if (idx < 0) idx += n;
      if (idx !== st.active) {
        st.active = idx;
        setActive(idx);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [n, theta]);

  // pointer drag with inertia (window listeners keep card clicks working)
  useEffect(() => {
    const st = s.current;
    const move = (e: PointerEvent) => {
      if (!st.dragging) return;
      const now = performance.now();
      const dt = Math.max(now - st.lastT, 1);
      const dx = e.clientX - st.lastX;
      if (Math.abs(dx) > 3) st.wasDragged = true;
      const da = dx * (window.innerWidth < 640 ? 0.42 : 0.32);
      st.target += da;
      st.velocity = Math.max(-18, Math.min(18, (da / dt) * 14));
      st.lastX = e.clientX;
      st.lastT = now;
    };
    const up = () => {
      if (!st.dragging) return;
      st.dragging = false;
      if (Math.abs(st.velocity) < 0.8) {
        st.velocity = 0;
        st.target = Math.round(st.target / theta) * theta;
      }
      window.setTimeout(() => { st.wasDragged = false; }, 60);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [theta]);

  // horizontal wheel / trackpad only (vertical wheel keeps scrolling the page)
  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;
    const st = s.current;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      st.velocity = 0;
      st.target -= e.deltaX * 0.16;
      window.clearTimeout(st.wheel);
      st.wheel = window.setTimeout(() => { st.target = Math.round(st.target / theta) * theta; }, 130);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [theta]);

  const step = useCallback((dir: 1 | -1) => {
    const st = s.current;
    st.velocity = 0;
    st.target = (Math.round(st.target / theta) + dir) * theta;
  }, [theta]);

  const rotateTo = (index: number) => {
    const st = s.current;
    st.velocity = 0;
    let diff = index - st.active;
    if (diff > n / 2) diff -= n;
    if (diff < -n / 2) diff += n;
    st.target = (Math.round(st.target / theta) - diff) * theta;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(-1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(1); }
    else if (e.key === 'Enter') { e.preventDefault(); onOpen(roles[s.current.active].id); }
  };

  const cardW = small ? 225 : 260;
  const cardH = small ? 300 : 340;
  const cur = roles[active];

  return (
    <div className="relative">
      {/* ambient colour glow that follows the front card */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-500"
        style={{ background: `radial-gradient(circle, ${cur.solid}38 0%, ${cur.solid}14 45%, transparent 70%)` }}
      />

      <div
        ref={sceneRef}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label="User roles"
        onKeyDown={onKeyDown}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          const st = s.current;
          st.dragging = true;
          st.wasDragged = false;
          st.velocity = 0;
          st.lastX = e.clientX;
          st.lastT = performance.now();
        }}
        className="relative flex select-none items-center justify-center outline-none"
        style={{ height: cardH + 90, perspective: small ? 950 : 1300, touchAction: 'pan-y', cursor: 'grab', overflowX: 'clip' }}
      >
        <div ref={carouselRef} className="relative" style={{ width: cardW, height: cardH, transformStyle: 'preserve-3d', willChange: 'transform' }}>
          {roles.map((r, i) => {
            const on = i === active;
            const Icon = r.icon;
            return (
              <div
                key={r.id}
                role="button"
                data-active={on}
                aria-label={`${r.title} (${r.count} users)`}
                onClick={() => {
                  if (s.current.wasDragged) return;
                  if (on) onOpen(r.id);
                  else rotateTo(i);
                }}
                className="absolute left-0 top-0 flex cursor-pointer flex-col justify-between rounded-[26px] p-5 text-white sm:p-6"
                style={{
                  width: cardW,
                  height: cardH,
                  transform: `rotateY(${theta * i}deg) translateZ(${radius}px)`,
                  background: `linear-gradient(135deg, ${r.from} 0%, ${r.via} 55%, ${r.to} 100%)`,
                  border: on ? '2px solid rgba(255,255,255,0.7)' : '1px solid rgba(255,255,255,0.25)',
                  opacity: on ? 1 : 0.6,
                  filter: on ? 'brightness(1.05)' : 'brightness(0.78)',
                  boxShadow: on
                    ? '0 30px 34px -22px rgba(7,35,32,0.6)'
                    : '0 24px 30px -22px rgba(7,35,32,0.45)',
                  transition: 'opacity .45s cubic-bezier(.22,1,.36,1), filter .45s cubic-bezier(.22,1,.36,1), box-shadow .45s ease, border-color .45s ease',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                {/* soft light streak */}
                <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[26px]" style={{ background: 'radial-gradient(circle at 20% 0%, rgba(255,255,255,0.28), transparent 55%)' }} />
                <div className="relative flex items-start justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/30 bg-white/20 shadow-lg backdrop-blur-md">
                    <Icon className="h-7 w-7" />
                  </div>
                  <span className="rounded-full border border-white/20 bg-black/25 px-3 py-1 text-xs font-bold">{r.count} Users</span>
                </div>
                <div className="relative my-auto">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">{r.subtitle}</p>
                  <h3 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{r.title}</h3>
                </div>
                <div className="relative flex items-center justify-between border-t border-white/20 pt-3 text-xs font-semibold text-white/90">
                  <span className="flex items-center gap-1.5"><KeyRound className="h-3.5 w-3.5" /> Usernames &amp; Passwords</span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/25"><ArrowRight className="h-3.5 w-3.5" /></span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* controls */}
      <div className="mt-2 flex items-center justify-center gap-4">
        <button type="button" aria-label="Previous role" onClick={() => step(1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition hover:bg-muted">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2">
          {roles.map((r, i) => (
            <button
              key={r.id}
              type="button"
              aria-label={r.title}
              onClick={() => rotateTo(i)}
              className="h-2.5 rounded-full transition-all"
              style={{ width: i === active ? 26 : 10, background: i === active ? r.solid : 'hsl(var(--border))' }}
            />
          ))}
        </div>
        <button type="button" aria-label="Next role" onClick={() => step(-1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition hover:bg-muted">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
      <p className="mt-3 text-center text-xs font-medium text-muted-foreground">Drag to rotate · tap the front card to open its users</p>
    </div>
  );
}
