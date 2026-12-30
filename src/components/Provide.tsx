import { OFFERS } from '../lib/offers';

/** What SailorLabs provides. The scene floats a folded paper thing in each .charm. */
export function Provide() {
  return (
    <section id="provide" className="stop provide" data-stop aria-labelledby="provide-name">
      <div className="copy">
        <h2 id="provide-name">What we provide</h2>
        <p className="does">
          The tools we wish existed when we were still learning how to build. They’re made for students, freshers and
          anyone who’d rather not start with a subscription.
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
                    <a key={l.url} href={l.url}>
                      {l.label}
                    </a>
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
