import { useEffect, useRef, useState } from 'react';

const END = 6.2; // total intro time (seconds)
const LOGO_SRC = '/intro-logo.png?v=20261129';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&display=swap');
#da-intro{position:fixed;inset:0;z-index:99999;overflow:hidden;background:#fff}
#da-intro svg{display:block}
#da-bg{position:absolute;inset:0;width:100%;height:100%}
#da-stage{position:absolute;left:50%;top:50%;width:min(78vw,52vh,380px);aspect-ratio:1;transform:translate(-50%,-50%)}
#da-logo{width:100%;height:100%;overflow:visible}
#da-name{position:absolute;left:0;right:0;text-align:center;font-family:Fredoka,'Trebuchet MS',system-ui,sans-serif;line-height:1.15;pointer-events:none}
#da-name div{white-space:nowrap}
#da-name span{display:inline-block;opacity:0}
#da-n1{color:#fff;font-weight:700;font-size:min(9.4vw,6.2vh,46px)}
#da-n2{color:#f6cc2f;font-weight:600;font-size:min(7.4vw,4.9vh,36px);letter-spacing:.12em}
#da-skip{position:absolute;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));min-width:64px;min-height:44px;border:1px solid rgba(255,255,255,.5);border-radius:22px;background:rgba(20,20,60,.75);color:#fff;font:600 14px system-ui,sans-serif;cursor:pointer}
`;

const N1 = 'Daarul-Arqam'.split('');
const N2 = 'Schools'.split('');

export default function AppIntro() {
  const [visible, setVisible] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const NS = 'http://www.w3.org/2000/svg';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const $ = (id: string): any => root.querySelector('#da-' + id);
    const parts = {
      stage: $('stage'), wipe: $('wipe'), blob: $('blob'), p1: $('p1'), p2: $('p2'),
      core: $('core'), full: $('full'), bits: $('bits'), spark: $('spark'), name: $('name'), skip: $('skip'),
    };
    const letters: HTMLElement[] = Array.from(root.querySelectorAll('#da-n1 span, #da-n2 span'));

    const colors = ['#f6cc2f', '#e06a2c', '#63B3A1', '#ffffff'];
    const bits: SVGLineElement[] = [];
    for (let i = 0; i < 12; i++) {
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('stroke', colors[i % 4]);
      l.setAttribute('stroke-width', String(i % 3 ? 9 : 16));
      parts.bits.appendChild(l);
      bits.push(l);
    }
    const sparks = [[196, 174], [257, 136], [320, 174]].map((p) => {
      const s = document.createElementNS(NS, 'path');
      s.setAttribute('d', 'M0-30Q3-3 30 0Q3 3 0 30Q-3 3-30 0Q-3-3 0-30Z');
      parts.spark.appendChild(s);
      return { el: s, x: p[0], y: p[1] };
    });

    const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
    const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const out = (x: number) => 1 - Math.pow(1 - x, 3);
    const back = (x: number) => {
      const c = 1.9;
      return x <= 0 ? 0 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
    };

    const sector = (cx: number, cy: number, r: number, start: number, sweep: number) => {
      if (sweep <= 0) return 'M0 0Z';
      let d = 'M' + cx + ' ' + cy;
      const n = Math.max(2, Math.ceil(sweep / 6));
      for (let i = 0; i <= n; i++) {
        const a = ((start + (sweep * i) / n) * Math.PI) / 180;
        d += 'L' + (cx + r * Math.sin(a)).toFixed(1) + ' ' + (cy - r * Math.cos(a)).toFixed(1);
      }
      return d + 'Z';
    };
    const around = (el: SVGElement, sx: number, sy: number, dy?: number) => {
      el.setAttribute('transform', 'translate(260.5 ' + (256.5 + (dy || 0)) + ') scale(' + sx + ' ' + sy + ') translate(-260.5 -256.5)');
    };

    const render = (t: number) => {
      const W = root.clientWidth, H = root.clientHeight;
      // 1. colour wipes across the white screen
      const w = ease(seg(t, 0.1, 1));
      parts.wipe.setAttribute('d', sector(W / 2, H / 2, Math.hypot(W, H), 0, 360 * w));

      // 2. pieces gather in the middle
      const b = seg(t, 0.65, 1.45);
      bits.forEach((l, i) => {
        const a = (i * Math.PI) / 6 + b * 1.6, r = (i % 2 ? 300 : 230) * (1 - ease(b)), len = 55 * Math.sin(Math.PI * b);
        l.setAttribute('x1', String(260.5 + r * Math.cos(a))); l.setAttribute('y1', String(256.5 + r * Math.sin(a)));
        l.setAttribute('x2', String(260.5 + (r + len) * Math.cos(a))); l.setAttribute('y2', String(256.5 + (r + len) * Math.sin(a)));
        l.style.opacity = b > 0 && b < 1 ? '1' : '0';
      });

      // 3. a drop falls, squashes, then grows into the big circle
      const fall = seg(t, 1.25, 1.7), grow = back(seg(t, 1.72, 2.25)), sq = Math.sin(Math.PI * seg(t, 1.6, 1.85));
      const s = 0.14 + 0.86 * grow;
      around(parts.blob, s * (1 + 0.45 * sq), s * (1 - 0.35 * sq), -260 * (1 - fall * fall));
      parts.blob.style.opacity = t < 1.25 ? '0' : '1';

      // 4. outer ring, centre emblem, then the name ring
      parts.p1.setAttribute('d', sector(260.5, 256.5, 300, 0, 360 * ease(seg(t, 2.05, 2.75))));
      const c = back(seg(t, 2.25, 2.85));
      around(parts.core, c, c); parts.core.style.opacity = t < 2.25 ? '0' : '1';
      parts.p2.setAttribute('d', sector(260.5, 256.5, 300, 207, 360 * seg(t, 2.65, 3.8)));
      parts.full.style.opacity = String(seg(t, 3.8, 3.95));

      // 5. sparkles
      sparks.forEach((p, i) => {
        const k = Math.sin(Math.PI * seg(t, 3.75 + i * 0.14, 4.3 + i * 0.14));
        p.el.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ') rotate(' + 90 * k + ') scale(' + k + ')');
      });

      // 6. logo rises, the name appears letter by letter
      const up = ease(seg(t, 3.95, 4.55)), size = parts.stage.offsetWidth;
      const dy = -up * size * 0.17, pulse = 1 + 0.035 * Math.sin(Math.PI * seg(t, 3.8, 4.1));
      parts.stage.style.transform = 'translate(-50%,-50%) translateY(' + dy + 'px) scale(' + pulse + ')';
      parts.name.style.top = H / 2 + size * 0.39 + 'px';
      letters.forEach((el, i) => {
        const a = 4.2 + i * 0.045, k = seg(t, a, a + 0.35);
        el.style.opacity = String(clamp(k * 2));
        el.style.transform = 'translateY(' + 26 * (1 - back(k)) + 'px) scale(' + (0.5 + 0.5 * out(k)) + ')';
      });

      // 7. the intro opens up to reveal the app
      const x = ease(seg(t, 5.65, END));
      const hole = ((x * Math.hypot(W, H)) / 2) * 1.05;
      const m = x > 0 ? 'radial-gradient(circle at 50% 50%,transparent ' + hole + 'px,#000 ' + (hole + 1) + 'px)' : 'none';
      root.style.webkitMaskImage = m; root.style.maskImage = m;
    };

    let raf = 0, start: number | null = null, done = false, timer = 0;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      document.body.style.overflow = oldOverflow;
      setVisible(false);
    };
    parts.skip.addEventListener('click', finish);

    if (/[?&]frame=/.test(window.location.search)) {
      render(parseFloat(window.location.search.split('frame=')[1]));
      return () => { document.body.style.overflow = oldOverflow; };
    }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      render(5.4);
      timer = window.setTimeout(finish, 1500);
    } else {
      const tick = (now: number) => {
        if (start === null) start = now;
        const t = (now - start) / 1000;
        if (t >= END) return finish();
        render(t);
        raf = requestAnimationFrame(tick);
      };
      render(0);
      raf = requestAnimationFrame(tick);
    }
    return () => {
      done = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      parts.skip.removeEventListener('click', finish);
      document.body.style.overflow = oldOverflow;
    };
  }, []);

  if (!visible) return null;

  return (
    <div id="da-intro" ref={rootRef} role="img" aria-label="Daarul-Arqam Schools">
      <style>{CSS}</style>
      <svg id="da-bg" aria-hidden="true">
        <path id="da-wipe" fill="#25255e" />
      </svg>
      <div id="da-stage">
        <svg id="da-logo" viewBox="0 0 512 512" aria-hidden="true">
          <defs>
            <image id="da-img" width="512" height="512" href={LOGO_SRC} />
            <clipPath id="da-cIn"><circle cx="260.5" cy="256.5" r="144" /></clipPath>
            <clipPath id="da-cBand"><path clipRule="evenodd" d="M42 256.5a218.5 218.5 0 1 0 437 0a218.5 218.5 0 1 0-437 0ZM117.5 256.5a143 143 0 1 0 286 0a143 143 0 1 0-286 0Z" /></clipPath>
            <clipPath id="da-cRim"><path clipRule="evenodd" d="M0 256.5a260.5 260.5 0 1 0 521 0a260.5 260.5 0 1 0-521 0ZM43 256.5a217.500 217.500 0 1 0 435 0a217.500 217.500 0 1 0-435 0Z" /></clipPath>
            <clipPath id="da-sw1"><path id="da-p1" /></clipPath>
            <clipPath id="da-sw2"><path id="da-p2" /></clipPath>
          </defs>
          <g id="da-bits" strokeLinecap="round"></g>
          <circle id="da-blob" cx="260.5" cy="256.5" r="219" fill="#5aa596" />
          <g clipPath="url(#da-sw1)"><g clipPath="url(#da-cRim)"><use href="#da-img" /></g></g>
          <g clipPath="url(#da-sw2)"><g clipPath="url(#da-cBand)"><use href="#da-img" /></g></g>
          <g id="da-core"><g clipPath="url(#da-cIn)"><use href="#da-img" /></g></g>
          <use id="da-full" href="#da-img" opacity="0" />
          <g id="da-spark" fill="#fff"></g>
        </svg>
      </div>
      <div id="da-name" aria-hidden="true">
        <div id="da-n1">{N1.map((c, i) => <span key={i}>{c}</span>)}</div>
        <div id="da-n2">{N2.map((c, i) => <span key={i}>{c}</span>)}</div>
      </div>
      <button id="da-skip" type="button">Ruka</button>
    </div>
  );
}
