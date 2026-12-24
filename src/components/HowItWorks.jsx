import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { DEFS, GRID, STREAM, DEVICES } from '../how/stack.js';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Animation offsets in the 12 s loop, and where each text block sits on the 1280 x 1031 stage.
const STEPS = [
  {
    n: 1, o: '0s', tag: '01 · Upload', short: 'Upload', title: 'Drop in your case files',
    text: 'Drag PDFs in from your laptop, scanned ones too. They go to a computer in your office, never to the internet.',
    icon: <><path d="M5 3h8l4 4v14H5z" /><path d="M11 17v-7M8 13l3-3 3 3" /></>,
    tb: { left: 40, top: 103 }, bar: { left: 356, top: 85 },
  },
  {
    n: 2, o: '-9s', tag: '02 · Read and index', short: 'Read and index', title: 'Every page, filed by matter',
    text: 'Text is read page by page, with OCR for scans. Each matter is walled off, so a search only ever sees one.',
    icon: <><path d="M4 7h10M4 11h8M4 15h6" /><circle cx="16" cy="15" r="3.5" /><path d="M18.5 17.5l2.5 2.5" /></>,
    tb: { left: 940, top: 335 }, bar: { left: 924, top: 317 },
  },
  {
    n: 3, o: '-6s', tag: '03 · Answer', short: 'Answer', title: 'Ask in plain English',
    text: 'The model runs on your own GPU. It answers from your documents, and text planted to trick an AI is removed first.',
    icon: <path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" />,
    tb: { left: 40, top: 567 }, bar: { left: 356, top: 549 },
  },
  {
    n: 4, o: '-3s', tag: '04 · Check and cite', short: 'Check and cite', title: 'Proof on every line',
    text: 'Numbers and sections are checked against the cited page before you see them. One click opens that page.',
    icon: <><path d="M5 3h8l4 4v14H5z" /><path d="M8 13l2.5 2.5L15 11" /></>,
    tb: { left: 940, top: 799 }, bar: { left: 924, top: 781 },
  },
];

const STACK_LABEL =
  'An exploded stack of four devices: upload, read and index, answer, and check and cite. The active step glows.';

// Each device's box on the stage, used to crop it for the phone layout.
const deviceBox = (n) => `488 ${52 + 232 * (n - 1)} 304 220`;

function StepText({ s, Tag = 'div', className = '', style }) {
  const v = { '--o': s.o };
  return (
    <Tag className={`${className} ph${s.n} hz${s.n}`} style={style}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"
        strokeLinecap="round" strokeLinejoin="round" className="anim ic" style={v} aria-hidden="true">{s.icon}</svg>
      <div className="anim tg" style={v}>{s.tag}</div>
      <h3 className="anim hh" style={v}>{s.title}</h3>
      <p className="anim pp" style={v}>{s.text}</p>
    </Tag>
  );
}

export default function HowItWorks() {
  const [step, setStep] = useState('play');
  const [offscreen, setOffscreen] = useState(false);
  const sectionRef = useRef(null);
  const wrapRef = useRef(null);
  const stageRef = useRef(null);

  // Scale the 1280 px stage to fit. Under 1100 px, crop to the centre column (x 380 to 900).
  useIsoLayoutEffect(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    const fit = () => {
      const narrow = window.matchMedia('(max-width: 1099px)').matches;
      if (narrow) {
        const avail = wrap.parentElement.clientWidth;
        const k = Math.min(1, avail / 520, 640 / 1031);
        wrap.style.maxWidth = 520 * k + 'px';
        wrap.style.height = 1031 * k + 'px';
        stage.style.transform = `translateX(${-380 * k}px) scale(${k})`;
      } else {
        const k = Math.min(1, wrap.parentElement.clientWidth / 1280);
        wrap.style.maxWidth = '';
        wrap.style.height = 1031 * k + 'px';
        stage.style.transform = `scale(${k})`;
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap.parentElement);
    return () => ro.disconnect();
  }, []);

  // Pause the loop while the section is off screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting));
    io.observe(sectionRef.current);
    return () => io.disconnect();
  }, []);

  const fullStack = GRID + STREAM + DEVICES[4] + DEVICES[3] + DEVICES[2] + DEVICES[1];

  return (
    <section id="how" ref={sectionRef} data-step={step} className={`how sec${offscreen ? ' off' : ''}`}
      aria-labelledby="how-title">
      {/* Shared gradients for every copy of the stack artwork. */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false"
        dangerouslySetInnerHTML={{ __html: DEFS }} />
      <div className="how-inner">
        <div className="how-head">
          <h2 id="how-title">Four layers.<br />All inside your office.</h2>
          <p className="lead">Pagemark is one stack on one server you control. Nothing in it calls out to the internet or to any AI company.</p>
        </div>

        <div className="stagewrap" ref={wrapRef}>
          <div className="stage" ref={stageRef}>
            <svg viewBox="0 0 1280 1031" width="1280" height="1031" role="img" aria-label={STACK_LABEL}
              dangerouslySetInnerHTML={{ __html: fullStack }} />
            {STEPS.map((s) => (
              <div key={s.n}>
                <StepText s={s} className="tb" style={{ left: s.tb.left, top: s.tb.top }} />
                <div className={`anim w ph${s.n} bar`} style={{ '--o': s.o, left: s.bar.left, top: s.bar.top }} />
              </div>
            ))}
          </div>
        </div>

        <ol className="steps-list">
          {STEPS.map((s) => <StepText key={s.n} s={s} Tag="li" className="step-item" />)}
        </ol>

        <ol className="phone-steps">
          {STEPS.map((s) => (
            <li key={s.n} className="phone-step">
              <svg className="device" viewBox={deviceBox(s.n)} aria-hidden="true" focusable="false"
                dangerouslySetInnerHTML={{ __html: DEVICES[s.n] }} />
              <StepText s={s} className="step-item" />
            </li>
          ))}
        </ol>

        <div className="stp-row" role="group" aria-label="Show a step">
          {STEPS.map((s) => (
            <button key={s.n} type="button" className={`stp hz${s.n}`} aria-pressed={step === String(s.n)}
              onClick={() => setStep(String(s.n))}>
              <span className="track" aria-hidden="true"><span className={`anim pf pf${s.n}`} style={{ '--o': s.o }} /></span>
              <span className="num">{String(s.n).padStart(2, '0')}</span>{s.short}
            </button>
          ))}
          <button type="button" className="play" aria-pressed={step === 'play'} onClick={() => setStep('play')}>
            Play all
          </button>
        </div>
      </div>
    </section>
  );
}
