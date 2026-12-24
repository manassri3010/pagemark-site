import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { animate, useMotionValue, useSpring } from 'motion/react';
import {
  LAWYERS_MIN as N0, LAWYERS_MAX as N1, LAWYERS_START,
  cloudPerLawyer, pagemarkPerLawyer as pm, formatINR as fmt,
} from '../data/costs.js';

const COST_POST =
  'https://manassrivastava.hashnode.dev/running-a-private-legal-ai-on-a-49-hour-gpu-what-an-8b-model-really-costs-in-india';
const YMAX = 2400;
const BLUE = '#4c8dff';
const PAD_TOP = 104;
const PAD_BOT = 48;

// useLayoutEffect warns during server rendering; fall back to useEffect there.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const valueText = (n) =>
  `${n} lawyers: Pagemark ${fmt(pm(n))}, cloud AI ${fmt(cloudPerLawyer)} per lawyer per month, no files leave your office`;

const clamp = (v) => Math.min(N1, Math.max(N0, v));

export default function HeroChart() {
  const wrapRef = useRef(null);
  const tipRef = useRef(null);
  const nodes = useRef({});
  const ref = (k) => (el) => { nodes.current[k] = el; };
  const reduceRef = useRef(false);
  const dragging = useRef(false);
  const shownN = useRef(LAWYERS_START);

  const [size, setSize] = useState(null);

  const target = useMotionValue(LAWYERS_START);
  const cur = useSpring(target, { stiffness: 210, damping: 30, restDelta: 0.001 });
  const reveal = useMotionValue(0);

  // Measure the wrapper and keep the SVG in its own pixel space.
  useIsoLayoutEffect(() => {
    const el = wrapRef.current;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setSize((s) => (s && s.W === r.width && s.H === r.height ? s : { W: r.width, H: r.height }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const geo = useMemo(() => {
    if (!size) return null;
    const { W, H } = size;
    const X = (n) => ((n - N0) / (N1 - N0)) * W;
    const Y = (v) => H - PAD_BOT - (v / YMAX) * (H - PAD_BOT - PAD_TOP);
    let line = '';
    for (let n = N0; n <= N1; n += 0.25) line += (line ? 'L' : 'M') + X(n).toFixed(1) + ',' + Y(pm(n)).toFixed(1);
    const base = H - PAD_BOT;
    const area = `${line}L${X(N1)},${base}L${X(N0)},${base}Z`;
    const cy = Y(cloudPerLawyer);
    // Fewer labels on narrow charts, and "5 lawyers" anchored left once it would clip.
    const narrow = W < 600;
    const medium = W < 1000;
    const list = narrow ? [5, 20, 40, 60] : medium ? [5, 20, 30, 40, 50, 60, 70] : [5, 10, 20, 30, 40, 50, 60, 70];
    const ticks = list.map((n) => ({
      n, x: n === 5 && medium ? Math.max(X(n) - 6, 12) : X(n), label: n === 5 ? '5 lawyers' : String(n),
      anchor: n === 5 && medium ? 'start' : 'middle',
    }));
    return { W, H, X, Y, line, area, base, cy, cloud: `M0,${cy}L${W},${cy}`, ticks, narrow };
  }, [size]);

  // Push the crosshair, clips, dots, tooltip and ARIA values straight to the DOM.
  useEffect(() => {
    if (!geo) return;
    const { W, X, Y, base, cy } = geo;
    const nd = nodes.current;
    const update = () => {
      const c = cur.get();
      const xh = X(c);
      const py = Y(pm(c));
      nd.clipL.setAttribute('width', Math.max(0, xh));
      nd.clipR.setAttribute('x', xh);
      nd.clipR.setAttribute('width', Math.max(0, W - xh));
      nd.clipT.setAttribute('width', Math.max(0, W * reveal.get() + 4));
      const tip = tipRef.current;
      const tipH = tip.offsetHeight;
      nd.vline.setAttribute('x1', xh); nd.vline.setAttribute('x2', xh);
      nd.vline.setAttribute('y1', tipH); nd.vline.setAttribute('y2', base);
      for (const [e, y] of [[nd.halo, py], [nd.pDot, py], [nd.cDot, cy]]) {
        e.setAttribute('cx', xh); e.setAttribute('cy', y);
      }
      const tw = tip.offsetWidth;
      tip.style.left = Math.min(Math.max(xh, tw / 2 + 8), W - tw / 2 - 8) + 'px';
      const n = Math.round(c);
      if (n !== shownN.current) {
        shownN.current = n;
        nd.tN.textContent = n;
        nd.tP.textContent = fmt(pm(n));
        wrapRef.current.setAttribute('aria-valuenow', n);
        wrapRef.current.setAttribute('aria-valuetext', valueText(n));
      }
    };
    update();
    const a = cur.on('change', update);
    const b = reveal.on('change', update);
    return () => { a(); b(); };
  }, [geo, cur, reveal]);

  // Reveal on load, unless reduced motion is on.
  useEffect(() => {
    reduceRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceRef.current) { reveal.set(1); return; }
    const controls = animate(reveal, 1, { duration: 1.3, ease: 'linear' });
    return () => controls.stop();
  }, [reveal]);

  const setTarget = (v) => {
    const n = clamp(v);
    target.set(n);
    if (reduceRef.current) cur.jump(n);
  };
  const setFromX = (clientX) => {
    const r = wrapRef.current.getBoundingClientRect();
    setTarget(N0 + ((clientX - r.left) / r.width) * (N1 - N0));
  };

  const onPointerDown = (e) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setFromX(e.clientX);
  };
  const onPointerMove = (e) => {
    if (dragging.current || e.pointerType === 'mouse') setFromX(e.clientX);
  };
  const stopDrag = () => { dragging.current = false; };

  const onKeyDown = (e) => {
    const now = Math.round(target.get());
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key];
    if (step) { setTarget(now + step); e.preventDefault(); }
    else if (e.key === 'Home') { setTarget(N0); e.preventDefault(); }
    else if (e.key === 'End') { setTarget(N1); e.preventDefault(); }
  };

  return (
    <>
      <div
        className="chartwrap" ref={wrapRef} tabIndex={0} role="slider"
        aria-label="Lawyers in your firm" aria-valuemin={N0} aria-valuemax={N1}
        aria-valuenow={LAWYERS_START} aria-valuetext={valueText(LAWYERS_START)}
        onKeyDown={onKeyDown}
      >
        <svg
          className="chart" aria-hidden="true" focusable="false"
          viewBox={geo ? `0 0 ${geo.W} ${geo.H}` : undefined}
          onPointerDown={onPointerDown} onPointerMove={onPointerMove}
          onPointerUp={stopDrag} onPointerCancel={stopDrag}
        >
          {geo && (
            <>
              <defs>
                <linearGradient id="hc-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor={BLUE} stopOpacity=".32" />
                  <stop offset="1" stopColor={BLUE} stopOpacity=".03" />
                </linearGradient>
                <pattern id="hc-hatch" width="7" height="7" patternUnits="userSpaceOnUse">
                  <line x1="1" y1="0" x2="1" y2="7" stroke="rgba(76,141,255,.22)" strokeWidth="1" />
                </pattern>
                <clipPath id="hc-cl"><rect ref={ref('clipL')} x="0" y="0" width="0" height={geo.H} /></clipPath>
                <clipPath id="hc-cr"><rect ref={ref('clipR')} x="0" y="0" width={geo.W} height={geo.H} /></clipPath>
                <clipPath id="hc-ct"><rect ref={ref('clipT')} x="-2" y="0" width="0" height={geo.H} /></clipPath>
              </defs>
              <line x1="0" x2={geo.W} y1={geo.base} y2={geo.base} stroke="#1f1f1f" />
              {geo.ticks.map((t) => (
                <text key={t.n} x={t.x} y={geo.H - 14} textAnchor={t.anchor} fontSize={geo.narrow ? 12 : 14}
                  fill="#8a8a8a" fontFamily="Inter, system-ui">{t.label}</text>
              ))}
              <g clipPath="url(#hc-ct)">
                <path d={geo.area} fill="url(#hc-fill)" clipPath="url(#hc-cl)" />
                <path d={geo.area} fill="url(#hc-hatch)" clipPath="url(#hc-cr)" />
                <path d={geo.cloud} fill="none" stroke="#a3a3a3" strokeWidth="1.6" clipPath="url(#hc-cl)" />
                <path d={geo.cloud} fill="none" stroke="#5c5c5c" strokeWidth="1.4" strokeDasharray="2 5" clipPath="url(#hc-cr)" />
                <path d={geo.line} fill="none" stroke={BLUE} strokeWidth="2.6" strokeLinecap="round" clipPath="url(#hc-cl)" />
                <path d={geo.line} fill="none" stroke={BLUE} strokeWidth="1.8" strokeDasharray="3 5" strokeLinecap="round" clipPath="url(#hc-cr)" />
              </g>
              <line ref={ref('vline')} stroke="#3a3a3a" strokeWidth="1" />
              <circle ref={ref('halo')} r="13" fill="rgba(76,141,255,.2)" />
              <circle ref={ref('pDot')} r="7" fill={BLUE} stroke="#0a0a0a" strokeWidth="2.5" />
              <circle ref={ref('cDot')} r="5" fill="#a3a3a3" stroke="#0a0a0a" strokeWidth="2" />
            </>
          )}
        </svg>
        <div className="tip" ref={tipRef} aria-hidden="true">
          <div><b ref={ref('tN')}>{LAWYERS_START}</b><span className="bl">Lawyers</span></div>
          <div><b ref={ref('tP')}>{fmt(pm(LAWYERS_START))}</b><span><i className="dot" style={{ background: BLUE }} />Pagemark</span></div>
          <div><b>{fmt(cloudPerLawyer)}</b><span><i className="dot" style={{ background: '#a3a3a3' }} />Cloud AI</span></div>
          <div><b>0</b><span>Files leave</span></div>
        </div>
      </div>
      <div className="chart-foot">
        <a href={COST_POST}>How we got these numbers →</a>
      </div>
    </>
  );
}
