import { MESSAGE_LINKS, STEPS } from '../lib/message';
import { Out } from './Out';

/** One message, start to finish. The scene shows it in .desk: a letter in a flask, one part of its story for each step you scroll through. */
export function Message() {
  return (
    <section id="message" className="stop message" data-stop aria-labelledby="message-name">
      <div className="hold">
        <div className="copy">
          <h2 id="message-name">A message’s journey</h2>
          <p className="does">
            Our tools lean on one another. Send a note in RelayFlow, and it is Vibe Message that makes a friend’s phone buzz.
          </p>
          <ol>
            {STEPS.map((s) => (
              <li key={s.name}>
                <h3>{s.name}</h3>
                <p>{s.does}</p>
              </li>
            ))}
          </ol>
          <div className="links">
            {MESSAGE_LINKS.map((l) => (
              <Out key={l.url} href={l.url}>
                {l.label}
              </Out>
            ))}
          </div>
        </div>
        <div className="desk" />
      </div>
    </section>
  );
}
