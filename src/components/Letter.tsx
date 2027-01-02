import { useEffect, useRef, useState, type FormEvent } from 'react';
import { EMAIL } from '../lib/contact';
import { checkLetter, LIMITS, mailto, type Letter as Words, type Mistakes } from '../lib/letter';

type State = 'writing' | 'sending' | 'sent' | 'off' | 'busy' | 'failed';

const TROUBLE: Partial<Record<State, string>> = {
  off: 'This form cannot send mail yet, so nothing has gone out. Your message is ready to open in your own mail app.',
  busy: 'Too many messages have arrived in a short time. Please wait ten minutes, or send it from your own mail app.',
  failed: 'Your message did not go through. Please try again, or send it from your own mail app.',
};

/** A sheet of paper to write on. Sent, it folds up and sails off. `onSent` says whether the sea takes the sheet from here. */
export function Letter({ onSent }: { onSent: (sheet: DOMRect) => boolean }) {
  const form = useRef<HTMLFormElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const [state, setState] = useState<State>('writing');
  const [taken, setTaken] = useState(false);
  const [mistakes, setMistakes] = useState<Mistakes>({});
  const [words, setWords] = useState<Words>({ name: '', email: '', message: '' });

  function fix(found: Mistakes) {
    setMistakes(found);
    setState('writing');
    const first = Object.keys(found)[0];
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  // The form can't hold the focus any longer, so the good news takes it as soon as it's there.
  useEffect(() => {
    if (state === 'sent') status.current?.focus({ preventScroll: true });
  }, [state]);

  async function send(e: FormEvent) {
    e.preventDefault();
    if (state === 'sending') return;
    const { letter, mistakes: found } = checkLetter({ ...words });
    if (Object.keys(found).length) return fix(found);
    setMistakes({});
    setState('sending');
    try {
      const website = new FormData(form.current!).get('website');
      const reply = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...letter, website }),
        signal: AbortSignal.timeout(30_000),
      });
      const body = await reply.json();
      if (body.sent) {
        setTaken(onSent(form.current!.getBoundingClientRect()));
        setState('sent');
      } else if (body.problem === 'invalid') fix(body.mistakes);
      else setState(body.problem === 'off' || body.problem === 'busy' ? body.problem : 'failed');
    } catch {
      setState('failed');
    }
  }

  const field = (name: keyof Words) => ({
    name,
    value: words[name],
    maxLength: name === 'message' ? undefined : LIMITS[name],
    'aria-invalid': mistakes[name] ? true : undefined,
    'aria-describedby': mistakes[name] ? `letter-${name}` : undefined,
    onChange: (e: { target: { value: string } }) => setWords({ ...words, [name]: e.target.value }),
  });
  const mistake = (name: keyof Words) => mistakes[name] && <small id={`letter-${name}`}>{mistakes[name]}</small>;

  return (
    <div className="letter" data-state={state} data-taken={(state === 'sent' && taken) || undefined}>
      <form ref={form} onSubmit={send} action="/api/contact" method="post" noValidate inert={state === 'sent'}>
        <label>
          Your name
          <input {...field('name')} autoComplete="name" />
          {mistake('name')}
        </label>
        <label>
          Email
          <input {...field('email')} type="email" autoComplete="email" />
          {mistake('email')}
        </label>
        <label className="whole">
          Message
          <textarea {...field('message')} rows={4} />
          {mistake('message')}
        </label>
        <label className="unseen" aria-hidden="true">
          Leave this empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        <div className="whole links">
          <button className="button" type="submit" aria-disabled={state === 'sending'}>
            {state === 'sending' ? 'Sending…' : 'Send message'}
          </button>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </div>
        <div className="whole trouble" role="alert">
          {TROUBLE[state] && (
            <>
              <p>{TROUBLE[state]}</p>
              <a href={mailto(EMAIL, checkLetter({ ...words }).letter)}>Open in my mail app</a>
            </>
          )}
        </div>
      </form>
      {state === 'sent' && (
        <p className="sent" ref={status} tabIndex={-1}>
          <strong>Your message is on its way.</strong> We will reply to {words.email.trim()}.
          <button
            type="button"
            className="button small"
            onClick={() => {
              setWords({ ...words, message: '' });
              setState('writing');
            }}
          >
            Write another
          </button>
        </p>
      )}
      <noscript>
        <a className="button" href={`mailto:${EMAIL}`}>
          {EMAIL}
        </a>
      </noscript>
    </div>
  );
}
