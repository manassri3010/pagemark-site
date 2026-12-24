import { useRef, useState } from 'react';

const ENDPOINT = 'https://formsubmit.co/ajax/d5c6acdb7593ed67104ba3393828d2b7';
const CONTACT = 'manassri3010@gmail.com';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const LAWYERS = [['1-5', '1 to 5'], ['6-30', '6 to 30'], ['30+', '30+']];
const RUN_WHERE = [['own server', 'on our own server'], ['GPU in India', 'on a GPU in India'], ['not sure', 'not sure yet']];

// Radio-style pill group: one choice, arrow keys move it, roving tabindex.
function Pills({ label, options, value, onChange }) {
  const refs = useRef([]);
  const onKeyDown = (e, i) => {
    const last = options.length - 1;
    const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const j = (to + options.length) % options.length;
    onChange(options[j][0]);
    refs.current[j]?.focus();
  };
  return (
    <span className="chips" role="radiogroup" aria-label={label}>
      {options.map(([v, text], i) => (
        <button key={v} ref={(el) => { refs.current[i] = el; }} type="button" className="chip" role="radio"
          aria-checked={value === v} tabIndex={value === v ? 0 : -1}
          onClick={() => onChange(v)} onKeyDown={(e) => onKeyDown(e, i)}>{text}</button>
      ))}
    </span>
  );
}

const EMPTY = { name: '', firm: '', city: '', email: '', _honey: '' };

export default function PilotForm() {
  const [fields, setFields] = useState(EMPTY);
  const [lawyers, setLawyers] = useState('1-5');
  const [runWhere, setRunWhere] = useState('own server');
  const [invalid, setInvalid] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | slow | failed | sent
  const [message, setMessage] = useState('');
  const inputs = useRef({});
  const thanksRef = useRef(null);
  const slowTimer = useRef(null);

  const bind = (name) => ({
    id: `f-${name}`, name, value: fields[name],
    ref: (el) => { inputs.current[name] = el; },
    onChange: (e) => {
      const next = { ...fields, [name]: e.target.value };
      setFields(next);
      if (invalid[name]) setInvalid(check(next).bad);
    },
  });

  function check(f) {
    const bad = {};
    const errors = [];
    if (!f.name.trim()) { bad.name = true; errors.push('your name'); }
    if (!f.firm.trim()) { bad.firm = true; errors.push("your firm's name"); }
    if (!EMAIL_RE.test(f.email.trim())) { bad.email = true; errors.push(f.email.trim() ? 'a valid email' : 'your email'); }
    return { bad, errors };
  }

  async function send() {
    setStatus('sending');
    setMessage('');
    clearTimeout(slowTimer.current);
    slowTimer.current = setTimeout(() => setStatus((s) => (s === 'sending' ? 'slow' : s)), 6000);
    const payload = {
      name: fields.name.trim(), firm: fields.firm.trim(), lawyers, city: fields.city.trim(),
      run_where: runWhere, email: fields.email.trim(),
      _subject: 'New Pagemark pilot request', _template: 'table', _honey: fields._honey,
    };
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !(data.success === true || data.success === 'true')) throw new Error(data.message || 'failed');
      clearTimeout(slowTimer.current);
      setStatus('sent');
      setFields(EMPTY);
      requestAnimationFrame(() => thanksRef.current?.focus());
    } catch {
      clearTimeout(slowTimer.current);
      setStatus('failed');
      setMessage("We couldn't send your request. Check your connection and try again, or email " + CONTACT + '.');
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    if (status === 'sending' || status === 'slow') return;
    const { bad, errors } = check(fields);
    setInvalid(bad);
    if (errors.length) {
      setStatus('idle');
      setMessage('Please add ' + errors.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.');
      inputs.current[Object.keys(bad)[0]]?.focus();
      return;
    }
    send();
  }

  function again() {
    setStatus('idle');
    setMessage('');
    setInvalid({});
    setLawyers('1-5');
    setRunWhere('own server');
    requestAnimationFrame(() => inputs.current.name?.focus());
  }

  const busy = status === 'sending' || status === 'slow';
  const sent = status === 'sent';

  return (
    <section id="pilot" className="pilot sec" aria-labelledby={sent ? 'thanks-title' : 'pilot-title'}>
      <div className="card">
        <div className="pilot-inner">
          <div className="thanks" role="status" hidden={!sent}>
            <h2 id="thanks-title" tabIndex={-1} ref={thanksRef}>Thank you.<br />We'll be in touch.</h2>
            <p className="lead">To have your details removed at any time, just <a href={`mailto:${CONTACT}`}>email us</a>.</p>
            <button type="button" className="btn light" onClick={again}>Send another</button>
          </div>

          <div hidden={sent}>
            <h2 id="pilot-title" className="pilot-title">
              Hey! We're ready to<br /><span className="soft">set up your pilot</span><span className="caret" aria-hidden="true">_</span>
            </h2>
            <form className="mad" noValidate onSubmit={onSubmit}>
              <p>
                My name is{' '}
                <label className="sr-only" htmlFor="f-name">Your name</label>
                <input className="blank w-name" type="text" autoComplete="name" placeholder="first and last name"
                  required aria-invalid={invalid.name || undefined} {...bind('name')} />
                {' '}from{' '}
                <label className="sr-only" htmlFor="f-firm">Firm</label>
                <span className="fill"><input className="blank w-firm" type="text" autoComplete="organization"
                  placeholder="your firm" required aria-invalid={invalid.firm || undefined} {...bind('firm')} /><span className="stop">.</span></span>
              </p>
              <p>
                We have <Pills label="Lawyers at the firm" options={LAWYERS} value={lawyers} onChange={setLawyers} /> lawyers in{' '}
                <label className="sr-only" htmlFor="f-city">City</label>
                <span className="fill"><input className="blank w-city" type="text" autoComplete="address-level2"
                  placeholder="city" {...bind('city')} /><span className="stop">.</span></span>
              </p>
              <p>
                We'd like it to run <Pills label="Where it should run" options={RUN_WHERE} value={runWhere} onChange={setRunWhere} /><span className="stop">.</span>
              </p>
              <p>
                Reach me at{' '}
                <label className="sr-only" htmlFor="f-email">Work email</label>
                <span className="fill"><input className="blank w-email" type="email" inputMode="email" autoComplete="email"
                  placeholder="name@yourfirm.in" required aria-invalid={invalid.email || undefined} {...bind('email')} /><span className="stop">.</span></span>
              </p>

              <div className="sr-only" aria-hidden="true">
                <label htmlFor="f-_honey">Leave this field empty</label>
                <input type="text" tabIndex={-1} autoComplete="off" {...bind('_honey')} />
              </div>

              <div className="send-row">
                <button className="btn light" type="submit" disabled={busy} aria-busy={busy}>
                  {status === 'slow' ? 'Still sending…' : busy ? 'Sending…' : 'Send request'}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </button>
                <span className="form-msg" role="alert">
                  {message}
                  {status === 'failed' && <button type="button" className="retry" onClick={send}>Try again</button>}
                </span>
                <span className="privacy">
                  Used only to contact you about a pilot. To have your details deleted, email{' '}
                  <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
                </span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
