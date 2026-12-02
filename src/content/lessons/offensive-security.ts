import type { Lesson } from "../types";

export const offensiveSecurity: Lesson = {
  slug: "offensive-security-intro",
  title: "Offensive security: think like an attacker",
  summary:
    "The same skills, the same tools, a signed permission slip. Follow an ethical hacker from first look to final report.",
  minutes: 7,
  overview: [
    "Offensive security means attacking a system the way a real attacker would, on purpose and with permission, so its weaknesses are found by someone on the owner's side first. The people who do it are called ethical hackers, penetration testers or red teamers.",
    "The other half of the field is defensive security: preventing attacks, spotting them and cleaning up afterwards. The two depend on each other. Defenders cannot fix what nobody has found, and a finding is worth nothing until somebody fixes it.",
    "This lesson follows one small job. A company hires a tester to look at its shop website. The tester finds a page the developers assumed nobody would ever see, and then has to decide what to do with it. That decision is what separates the job from the crime.",
  ],
  takeaways: [
    "Offensive security finds weaknesses by attacking; defensive security prevents, detects and responds.",
    "Written permission and an agreed scope are what make testing legal. No permission, no testing.",
    "A page with no links to it is not hidden. If the server will serve it, its name can be guessed.",
    "A tester proves a problem with the least possible impact, changes nothing, takes no data, and reports it.",
  ],
  actors: [
    {
      id: "tester",
      name: "Ethical hacker",
      short: "Tester",
      icon: "laptop",
      x: 12,
      y: 30,
      role: "A security professional hired to attack the company's systems and report what gives way. Works only inside the agreed scope.",
    },
    {
      id: "site",
      name: "Shop website",
      short: "Website",
      icon: "globe",
      x: 50,
      y: 30,
      role: "The public website being tested. It answers every request it receives, whether or not a link on the site points there.",
    },
    {
      id: "hidden",
      name: "Staff page",
      icon: "app",
      x: 88,
      y: 30,
      role: "An internal tool left on the public server. No link leads to it and, at the start, nothing checks who is asking for it.",
    },
    {
      id: "company",
      name: "The company",
      short: "Company",
      icon: "building",
      x: 50,
      y: 82,
      role: "The owner of the website. It decides what may be tested, receives the report and is responsible for the fix.",
    },
    {
      id: "attacker",
      name: "Criminal",
      icon: "attacker",
      x: 88,
      y: 82,
      role: "Someone with the same skills and tools as the tester, and no permission. They report nothing and keep what they find.",
      hostile: true,
    },
  ],
  steps: [
    {
      title: "Two people, one website",
      body: "An ethical hacker and a criminal look at the same shop. They know the same techniques and use the same tools. Offensive security is the work of doing what the criminal would do, first, so the weakness can be closed.",
      focus: ["tester", "site", "attacker"],
      badges: { tester: "invited", attacker: "not invited" },
    },
    {
      title: "Permission and scope come first",
      body: "Before a single request is sent, the company signs an agreement: which systems may be tested, on which dates, and what is off limits. Without that document the next steps would be a crime. With it, they are a penetration test.",
      messages: [
        { from: "company", to: "tester", label: "signed scope: shop site only", tone: "safe" },
      ],
      badges: { tester: "authorised 3 to 7 March" },
      code: {
        label: "Rules of engagement",
        text: "target      shop.northwind.example\nwindow      3 March to 7 March\nallowed     scanning, manual testing\nforbidden   changing data, taking customer records",
      },
    },
    {
      title: "Start with what anyone can see",
      body: "The tester browses the site like a customer and writes down every page it links to. Nothing is attacked yet. The aim is a map of what the site shows on purpose.",
      messages: [
        { from: "tester", to: "site", label: "GET /" },
        { from: "site", to: "tester", label: "200: home, products, contact" },
      ],
      code: {
        label: "Pages the site links to",
        text: "/\n/products\n/contact\n/login",
      },
    },
    {
      title: "Ask for pages that are not linked",
      body: "A server can hold pages no link points to. The tester runs a tool that requests hundreds of likely names from a wordlist and reads the status codes. 404 means nothing is there. Anything else deserves a look.",
      messages: [
        { from: "tester", to: "site", label: "GET /admin, /backup, /staff-portal …" },
        { from: "site", to: "tester", label: "404, 403, 200", tone: "warn" },
      ],
      code: {
        label: "What the scan prints",
        text: "/admin          404  not found\n/backup         403  forbidden\n/staff-portal   200  OK",
      },
    },
    {
      title: "A page nobody was meant to find",
      body: "/staff-portal loads. It shows tools for editing prices and exporting the customer list, and it never asked who was visiting. The developers relied on the address being secret. A secret address is not a lock.",
      messages: [
        { from: "tester", to: "site", label: "GET /staff-portal" },
        { from: "site", to: "hidden", label: "served, no login check", tone: "warn" },
      ],
      badges: { hidden: "prices + customer list" },
      tones: { hidden: "warn" },
    },
    {
      title: "What a criminal would do with it",
      body: "The criminal's wordlist contains the same guess and finds the same page. They would export every customer record, quietly change a few prices, and tell nobody. This is the damage the test exists to prevent.",
      messages: [
        { from: "attacker", to: "hidden", label: "export customers, set price 0.01", tone: "danger" },
      ],
      badges: { attacker: "same scan, same result" },
      tones: { hidden: "danger" },
    },
    {
      title: "What the tester does instead",
      body: "The tester takes the least proof that makes the point: one screenshot of the page loading. No price is changed and no customer record is downloaded. Then comes the report: what was found, how to repeat it, how serious it is and how to fix it.",
      messages: [
        { from: "tester", to: "company", label: "report: open staff page, proof, fix", tone: "safe" },
      ],
      badges: { tester: "nothing changed, nothing taken" },
    },
    {
      title: "Fixed before anyone else arrives",
      body: "The company puts the page behind a staff login and the tester checks the fix. When the criminal's scan comes by later, the page sends them to a sign-in form. The weakness was found by someone on the company's side first.",
      messages: [
        { from: "company", to: "site", label: "fix: staff login required", tone: "safe" },
        { from: "attacker", to: "hidden", label: "GET /staff-portal", tone: "danger", blocked: true },
      ],
      badges: { hidden: "login required" },
      tones: { site: "safe", hidden: "safe" },
    },
  ],
  terms: [
    {
      term: "Offensive security",
      meaning:
        "Attacking systems with permission, the way a real attacker would, to find weaknesses before they are abused. Also called ethical hacking or red teaming.",
    },
    {
      term: "Defensive security",
      meaning:
        "Preventing, detecting and responding to attacks: patching, monitoring, investigating incidents. Often called the blue team.",
    },
    {
      term: "Penetration test",
      meaning:
        "An authorised attack on agreed systems, limited in time, that ends with a written report of findings and fixes.",
    },
    {
      term: "Scope",
      meaning:
        "The written list of what may be tested, when and how. Anything not on it is off limits, however easy it looks.",
    },
    {
      term: "Content discovery",
      meaning:
        "Finding pages and files a site does not link to, usually by requesting many likely names from a wordlist.",
    },
  ],
  lab: {
    id: "content-discovery",
    title: "Find the page nobody linked",
    goal: "Scan a practice shop for unlinked pages, open what you find, then decide what an authorised tester does next.",
  },
  quiz: [
    {
      question:
        "A tester and a criminal run the same scan against the same website. What makes the tester's scan legitimate?",
      options: [
        "The tester uses safer tools",
        "The owner gave written permission for that target",
        "The tester did not find anything",
      ],
      answer: 1,
      why: "The technique is identical. Authorisation from the owner, for that system and that time, is the whole difference.",
    },
    {
      question: "A staff page has no links pointing to it and no login. How safe is it?",
      options: [
        "Not safe: its name can be guessed, and then anyone can use it",
        "Safe, as long as nobody shares the address",
        "Safe, because search engines cannot list it",
      ],
      answer: 0,
      why: "The server answers any request for that address. Wordlists exist precisely to guess such names, so the page needs a real access check.",
    },
    {
      question:
        "During a test you reach a page that would let you download every customer's details. What do you do?",
      options: [
        "Download the full list as evidence",
        "Change one record to prove you can",
        "Capture minimal proof, stop, and report it",
      ],
      answer: 2,
      why: "Showing that access is possible is enough. Taking personal data or altering records causes the harm you were hired to prevent.",
    },
  ],
  resources: [
    {
      label: "TryHackMe room: Offensive Security Intro (needs your account)",
      url: "https://tryhackme.com/room/offensivesecurityintro",
    },
    {
      label: "UK NCSC: penetration testing guidance",
      url: "https://www.ncsc.gov.uk/guidance/penetration-testing",
    },
  ],
};
