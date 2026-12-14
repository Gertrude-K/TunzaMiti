import { Link } from "react-router-dom";

const STEPS = [
  ["Plant trees", "Record the group, site, species, number planted and date. For example, 200 grevillea at Kiserian Primary on 12 December."],
  ["Wait for the first visit", "The site appears on the dashboard as “awaiting first check”."],
  ["Record a check", "Around 3 months later, count the trees that are alive and save the number. Repeat at 6 and 12 months."],
  ["Read the result", "150 alive out of 200 planted is 75% survival. The dashboard updates for the site and for everyone together."],
];

export default function About() {
  return (
    <div className="page prose">
      <h1>About TunzaMiti</h1>
      <p className="lead">
        TunzaMiti makes tree survival visible, so that planting is followed by care.
      </p>

      <h2>Why it exists</h2>
      <p>
        Kenya has a national target of growing 15 billion trees by 2032. Forest cover is about 8.8% against a goal of 30%.
        Planting is counted, but survival is not. Tree-planting apps record how many trees went into the ground, not how many are still alive.
      </p>
      <p>
        Survival varies a lot. An Auditor-General check found about 60% survival at one Samburu site and 98% at a site in Bomet.
        Without follow-up data, nobody knows which trees survived, where trees fail, or where support should go.
      </p>

      <h2>How it works</h2>
      <p>TunzaMiti works like a clinic card for trees. A nurse records a baby’s weight at each visit; a group records its trees at each follow-up.</p>
      <ol className="steps">
        {STEPS.map(([title, text]) => (
          <li key={title}><strong>{title}</strong><span>{text}</span></li>
        ))}
      </ol>
      <p className="formula">Survival rate = trees alive at latest check ÷ trees planted × 100</p>

      <h2>What it does for survival</h2>
      <p>TunzaMiti does not plant or water trees. It helps in two ways:</p>
      <ul>
        <li><strong>Accountability.</strong> A group that must report back in a few months is more likely to look after its trees.</li>
        <li><strong>Learning.</strong> Survival data shows which sites and species do well, so planners know where to direct effort.</li>
      </ul>

      <h2>Who it is for</h2>
      <p>
        Group coordinators at schools, churches, youth groups and NGOs log plantings and checks.
        Programme officers and partners use the dashboard to see survival by site. Anyone can view the public summary.
      </p>

      <h2>Limits</h2>
      <ul>
        <li>It relies on groups reporting honestly. Self-reported counts can be wrong.</li>
        <li>It needs internet access, which some rural groups may not have.</li>
        <li>National tools such as JazaMiti already record plantings. TunzaMiti focuses on follow-up and survival for small groups.</li>
      </ul>
      <p className="muted small">
        Next: GPS and maps, SMS check-ins, automatic reminders, and photo evidence with officer verification.
        Part of the SDG 15 (Life on Land) effort, supporting target 15.2.
      </p>

      <p><Link className="btn btn-light" to="/plant">Plant trees</Link></p>
    </div>
  );
}
