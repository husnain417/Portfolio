export const BRAND = 'Ghulam Husnain'
export const NAV = [
  ['#work', 'Work'],
  ['#experience', 'Experience'],
  ['#about', 'About'],
  ['#contact', 'Contact'],
]

export const RESUME = { href: '/assets/projects/Husnain_resume.pdf', label: 'Résumé (PDF)' }

export const HERO = {
  title: "I'm Husnain, an AI engineer who builds the full stack.",
  lede: 'I work on the harness around the model: tool calling, skills, context, memory and the agent loop. I also build the web, backend and data layers that turn it into a product.',
  now: 'Now at Z360, working on MillOS. Islamabad, Pakistan.',
  cta: 'See the work',
}

export const STACK = {
  label: 'The stack each project uses',
  caption: 'Everything I work with. Point at a project to see what it runs on.',
  picksLabel: 'Show a project in the stack',
}

export const AGENTS = {
  heading: 'How I work on agents',
  items: [
    [
      'Agent harness',
      <>
        {'At MillOS I work on the harness: the code around the model that gives it tools and keeps a run on track. '}
        <a href="#millos">See MillOS</a>
      </>,
    ],
    ['Tool calling and MCP', 'I build tools that agents can call, including MCP tools for project management and for a marketing team.'],
    ['Skills, context and memory', 'I manage which skills an agent loads, what goes into its context, and what it keeps in memory.'],
    ['The loop', 'An agent plans, calls a tool, reads the result and goes again. I work on keeping that loop on task.'],
  ],
}

export const EXPERIENCE = {
  heading: 'Experience',
  jobs: [
    {
      when: 'Sep 2026 to now',
      title: 'Software Developer, Z360',
      text: 'Agent harness, audits and fixes on MillOS. Before that, Client OS, a marketing MCP plugin and Project OS.',
    },
    {
      when: 'Mar to Sep 2026',
      title: 'Full Stack Developer, Olli Insure',
      text: 'Frontend and backend features for a multi-tenant insurance platform, and testing of user flows and design accuracy.',
    },
    {
      when: 'Nov 2024 to Mar 2026',
      title: 'Full Stack Developer, Rubrix Code',
      text: 'More than eight web applications for clients in Node.js, React, Next.js and MongoDB, with JWT sign-in and role-based access.',
    },
    {
      when: 'Jun to Aug 2023',
      title: 'Backend Intern, Sofit Consultancy',
      text: 'APIs and transaction workflows for a banking application.',
    },
  ],
  education: { when: 'Aug 2022 to Jun 2026', title: 'BS Software Engineering, FAST NUCES, Islamabad' },
}

export const ABOUT = {
  heading: 'About',
  avatar: 'A cartoon figure of Husnain in a dark suit and tie.',
  say: "I'm an AI engineer from Islamabad and a 2026 graduate of FAST NUCES. I like working across the whole stack, and testing things until they behave the way a user expects.",
  tools: [
    ['AI', 'Agent harnesses, MCP, LangGraph, Google Gemini, PyTorch, YOLOv11, OpenCV'],
    ['Languages', 'TypeScript, JavaScript, Python, Java, C#, C++'],
    ['Frontend', 'React, Next.js, React Native, HTML, CSS, Figma'],
    ['Backend', 'Node.js, Express, NestJS, Fastify, FastAPI, Spring Boot, .NET, Celery'],
    ['Data', 'PostgreSQL, MongoDB, MySQL, Redis, Supabase'],
    ['Cloud', 'Docker, GitHub Actions, AWS (EC2, S3, Lambda)'],
  ],
}

export const HELP = {
  heading: 'What I can help with',
  items: [
    [
      'AI agents and their tools',
      <>
        {'Giving an agent the tools, context and checks it needs to do real work in your product, including MCP servers. '}
        <a href="#millos">See MillOS</a>
      </>,
    ],
    [
      'Web apps, end to end',
      <>
        {'From the database to the screen: sign-in, roles, dashboards and payments. '}
        <a href="#olli">See Olli Insure</a>
      </>,
    ],
    [
      'Backends and APIs',
      <>
        {'APIs that hold up when things go wrong: offline sync, audit history, background jobs and rate limits. '}
        <a href="#toolvio">See Toolvio</a>
      </>,
    ],
    ['Audits and fixes', 'I use your app the way a customer would, list what breaks, fix it and check that it stays fixed.'],
  ],
}

export const CONTACT = {
  heading: 'Contact',
  say: 'Open to AI and full-stack engineering roles, and to freelance work.',
  email: 'ihusnain417@gmail.com',
  copy: 'Copy email',
  copied: 'Copied',
  copyFailed: 'Select and copy',
  copiedStatus: 'Email copied',
  copyFailedStatus: 'Copy did not work. The address is selected.',
  links: [
    { href: 'https://github.com/husnain417', label: 'GitHub' },
    { href: 'https://www.linkedin.com/in/ghulam-husnain-48b857315/', label: 'LinkedIn' },
    RESUME,
  ],
}

export const FOOTER = 'An earlier version of this site was built out of pancakes. The first one always burns.'
