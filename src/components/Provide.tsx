import { OFFERS } from '../lib/offers';
import { Out } from './Out';

/** What SailorLabs provides. The scene floats a small model in each .charm. */
export function Provide() {
  return (
    <section id="provide" className="stop provide" data-stop aria-labelledby="provide-name">
      <div className="copy">
        <h2 id="provide-name">What we make</h2>
        <p className="does">
          These are the tools we wished for when we were still learning to build. They are made for students, for newcomers
          to the craft, and for anyone who would rather not begin with a subscription.
        </p>
        <ul>
          {OFFERS.map((o) => (
            <li key={o.id}>
              <span className="charm" />
              <div>
                <h3>{o.name}</h3>
                <p>{o.does}</p>
                <div className="links">
                  {o.see.map((l) => (
                    <Out key={l.url} href={l.url}>
                      {l.label}
                    </Out>
                  ))}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
