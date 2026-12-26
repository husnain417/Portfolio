import { PICTURES } from './pictures'
const ext = (href, label) => (
  <a href={href} target="_blank" rel="noopener">
    {label}
  </a>
)

export const BACK = 'Back to work'
export const NEXT_LABEL = 'Next case study'

/* In a diagram node, `own` marks the boxes drawn in the accent colour. */
export const CASES = [
  {
    id: 'millos',
    title: 'MillOS',
    lede: 'An AI estimator for commercial millwork and casework shops.',
    facts: [
      ['Role', 'Agent harness, at Z360'],
      ['When', '2026 to now'],
      ['Team', '10 to 15 people'],
      ['Links', ext('https://millos.ai/', 'millos.ai')],
    ],
    figure: {
      ...PICTURES.millos,
      alt: 'Takeoff Studio in MillOS: an elevation drawing with coloured measurements above a list of cabinets, countertops and quantities.',
      caption: 'Takeoff Studio, as shown on the public MillOS site.',
    },
    sections: [
      {
        type: 'text',
        heading: 'Can a shop trust a price an AI worked out?',
        body: (
          <>
            <p>
              Millwork shops pass on jobs they could build because nobody has time to price them. A bid package can hold hundreds of drawing
              and specification pages, and every cabinet, countertop and trim run has to be found, measured and priced.
            </p>
            <p>
              MillOS gives that work to an AI estimator. The hard part is trust: a shop has to be able to check each number before it sends
              a bid.
            </p>
          </>
        ),
      },
      {
        type: 'text',
        heading: 'My part',
        body: (
          <ul>
            <li>Work on the agent harness, the code around the model that gives it tools and keeps a run on track.</li>
            <li>System audits, followed by fixes on the frontend and the backend.</li>
          </ul>
        ),
      },
      {
        type: 'diagram',
        heading: 'How it fits together',
        label:
          'A bid package goes to the agent harness, which measures and prices the work, produces a workbook and proposal, and hands them to an estimator to check.',
        nodes: [
          { title: 'Bid package', text: 'Drawings, specs, addenda' },
          { title: 'Agent harness', text: 'Plans, calls tools, asks questions', own: true },
          { title: 'Takeoff and pricing', text: "Measures drawings, uses the shop's rates" },
          { title: 'Workbook and proposal', text: 'An estimator checks and sends' },
        ],
        key: 'The marked box is the part I work on. Drawn from the public product description.',
      },
    ],
    next: { id: 'olli', label: 'Next: Olli Insure' },
  },
  {
    id: 'olli',
    title: 'Olli Insure',
    lede: 'Business insurance for people who work for themselves.',
    facts: [
      ['Role', 'Full Stack Developer'],
      ['When', 'March to September 2026'],
      ['Team', '10 to 15 people'],
      ['Links', ext('https://olli.insure', 'olli.insure')],
    ],
    figure: {
      ...PICTURES.olli,
      alt: 'The General Liability page on Olli, with limits, deductible and a Get Your Quote button.',
      caption: 'A public coverage page. The signed-in quote and payment screens are private.',
    },
    sections: [
      {
        type: 'text',
        heading: 'How do you get insured when you work for yourself?',
        body: (
          <p>
            Freelancers and one-person businesses often need cover before a client will hire them. Olli puts choosing, buying and managing
            that cover in one place. The platform is multi-tenant, so each customer's data has to stay separate.
          </p>
        ),
      },
      {
        type: 'text',
        heading: 'My part',
        body: (
          <p>
            I built features on both the frontend and the backend of a platform that handles quotes, policies and payments. I also tested
            user flows and checked screens against the design.
          </p>
        ),
      },
      {
        type: 'diagram',
        heading: 'How it fits together',
        label:
          'A customer uses the Next.js web app, which calls a Node.js backend for quotes, policies and payments, stored in PostgreSQL on PlanetScale.',
        nodes: [
          { title: 'Customer', text: 'Quote, policy, payment' },
          { title: 'Web app', text: 'Next.js', own: true },
          { title: 'Backend', text: 'Node.js, quote and policy flows', own: true },
          { title: 'Database', text: 'PostgreSQL on PlanetScale' },
        ],
        key: 'Marked boxes are the parts I worked on.',
      },
    ],
    next: { id: 'wearism', label: 'Next: Wearism' },
  },
  {
    id: 'wearism',
    title: 'Wearism',
    lede: 'Outfits from the clothes you already own.',
    facts: [
      ['Role', 'Backend and app integration'],
      ['When', '2025 to 2026'],
      ['Links', ext('https://www.thewearism.com', 'thewearism.com')],
    ],
    figure: {
      ...PICTURES.wearism,
      alt: "Three Wearism phone screens: a social feed of outfits, today's suggested look, and a request to swap clothes.",
      caption: 'App screens from the Wearism site, which describes them as representative of the build in testing.',
    },
    sections: [
      {
        type: 'text',
        heading: 'Why buy more when the wardrobe is already full?',
        body: (
          <p>
            Most people can't remember everything in their wardrobe, so they wear the same few things and buy more. Wearism builds the
            wardrobe from photos, then suggests outfits and lets people swap or sell what they don't wear.
          </p>
        ),
      },
      {
        type: 'text',
        heading: 'My part',
        body: (
          <ul>
            <li>Backend APIs for the wardrobe, marketplace and social features.</li>
            <li>Async processing, so slow image work doesn't hold up a request.</li>
            <li>Connecting all of it to the React Native app.</li>
          </ul>
        ),
      },
      {
        type: 'diagram',
        heading: 'How it fits together',
        label:
          'The React Native app calls a Node.js and Fastify API. Image jobs go through a queue to a FastAPI vision service using YOLOv11. Results are stored in PostgreSQL and MongoDB.',
        nodes: [
          { title: 'Mobile app', text: 'React Native' },
          { title: 'API', text: 'Node.js, Fastify', own: true },
          { title: 'Job queue', text: 'Celery, Redis', own: true },
          { title: 'Vision service', text: 'FastAPI, YOLOv11, PyTorch' },
        ],
        side: { title: 'Storage', text: 'PostgreSQL, MongoDB' },
        key: "Marked boxes are my main area. A simplified view, drawn from the project's tech list.",
      },
      {
        type: 'text',
        heading: 'The result',
        body: <p>The site is live with an early access list, and it describes the app as in testing.</p>,
      },
    ],
    next: { id: 'toolvio', label: 'Next: Toolvio' },
  },
  {
    id: 'toolvio',
    title: 'Toolvio',
    lede: 'Describe your data once and get an API that also works offline.',
    facts: [
      ['Role', 'Backend: sync, versioning, audit'],
      ['When', '2025'],
      ['Team', 'Two backend contributors'],
      ['Links', ext('https://github.com/husnain417/Toolvio_Backend', 'Code on GitHub')],
    ],
    figure: {
      app: true,
      alt: "Three concept phone screens: today's jobs while offline, a finished job with its map, checklist and photos, and a sync screen where one edit clashes with a job the office deleted.",
      caption: 'Concept screens made for this page, based on how the backend works. The repository holds the backend, not a mobile app.',
    },
    sections: [
      {
        type: 'text',
        heading: 'What happens when two people edit the same job offline?',
        body: (
          <p>
            A field service business keeps changing what it records about customers, jobs and invoices. Each change normally means new code
            and a release. Its technicians also work where there is no signal, and two people can edit the same job.
          </p>
        ),
      },
      {
        type: 'text',
        heading: 'My part',
        body: (
          <>
            <ul>
              <li>The audit log, with history and rollback.</li>
              <li>Offline sync, and the rules for resolving conflicting edits.</li>
              <li>Schema versions that separate safe changes from breaking ones, with migrations that can be undone.</li>
            </ul>
            <p>A teammate built sign-in and tenant roles.</p>
          </>
        ),
      },
      {
        type: 'sync',
        heading: 'Try the sync',
        text: "Edit either phone, then reconnect them. The outcomes follow the backend's default rules.",
      },
      {
        type: 'diagram',
        heading: 'How it fits together',
        label:
          'An offline client sends its changes to the API. The conflict resolver checks them and writes to MongoDB. Every write lands in the audit log, which feeds changes back to clients.',
        nodes: [
          { title: 'Client', text: 'Works offline, keeps its last version number' },
          { title: 'API', text: 'Express, endpoints built from schemas' },
          { title: 'Conflict resolver', text: 'Compares edits field by field', own: true },
          { title: 'Data and audit log', text: 'MongoDB, one number per change', own: true },
        ],
        loop: { title: 'Sync feed', text: "Everything after the client's last version", own: true },
        key: 'Marked boxes are the parts I built.',
      },
      {
        type: 'text',
        heading: 'A hard decision',
        body: (
          <>
            <p>
              <b>Where should offline clients read changes from?</b> I used the audit log. Every write already lands there with a rising
              version number, so a client only asks for what came after its last one. One log now covers history, rollback and sync.
            </p>
            <p>
              <b>The trade-off:</b> a write can be recorded twice, once by the API and once by MongoDB's change stream, so the sync feed has
              to remove duplicates. It also needs MongoDB to run as a replica set. A client more than 1,000 versions behind starts again
              with a full sync.
            </p>
          </>
        ),
      },
      {
        type: 'text',
        heading: 'The result',
        body: (
          <p>
            Two people can edit different fields of the same record offline and keep both changes. If they change the same field, the last
            one to sync wins and the log keeps the earlier value. An edit to a record that has since been deleted is not applied. It is
            flagged for a person.
          </p>
        ),
      },
    ],
    next: { id: 'millos', label: 'Next: MillOS' },
  },
]
