import type { Lesson } from "../types";

export const defensiveSecurity: Lesson = {
  slug: "defensive-security-intro",
  title: "Defensive security: notice it, stop it, fix it",
  summary:
    "An alert at 02:15 and one person on shift. Follow a break-in from the first wrong password to the fix that stops the next one.",
  minutes: 8,
  overview: [
    "Defensive security is the work of keeping attackers out, noticing quickly when one gets in anyway, and limiting what they can do. The people who do it are often called the blue team, and many of them work in a security operations centre, a team that watches an organisation's systems around the clock.",
    "No single tool does the job. A firewall turns away traffic that has no business arriving. Servers write down what happens to them. A monitoring system reads those records and looks for patterns. A person decides what the patterns mean and what to do about them.",
    "This lesson follows one night shift. An attacker guesses their way into a website's admin account. You will see what was prevented, what slipped through, how it was noticed, and the order in which a defender responds.",
  ],
  takeaways: [
    "Defence has stages: prevent, detect, contain, investigate, recover, improve. Prevention alone always leaks.",
    "Logs are the raw material. One line means little; a pattern across hundreds is an alert.",
    "Contain first, understand second. An attacker who is still connected keeps doing damage while you read.",
    "An incident is finished only when the weakness that allowed it has been closed.",
  ],
  actors: [
    {
      id: "attacker",
      name: "Attacker",
      icon: "attacker",
      x: 10,
      y: 30,
      role: "Someone on the internet trying whatever might work against the company's public systems.",
      hostile: true,
    },
    {
      id: "firewall",
      name: "Firewall",
      icon: "firewall",
      x: 37,
      y: 30,
      role: "A filter in front of the servers. It allows or drops traffic by rule: which address, which port, which direction.",
    },
    {
      id: "server",
      name: "Web server",
      short: "Server",
      icon: "server",
      x: 64,
      y: 30,
      role: "The company's website, including its admin sign-in. It has to be reachable from the internet, and it logs every request.",
    },
    {
      id: "monitor",
      name: "Log monitor",
      short: "Monitor",
      icon: "list",
      x: 40,
      y: 82,
      role: "A system that collects logs from every server and device and raises an alert when it sees a suspicious pattern. The usual name for it is a SIEM.",
    },
    {
      id: "analyst",
      name: "Defender",
      icon: "analyst",
      x: 88,
      y: 82,
      role: "The security analyst on shift. Reads alerts, decides which are real, and acts on the ones that are.",
    },
  ],
  steps: [
    {
      title: "Defence is layers and a person",
      body: "Nothing here is impressive on its own. The firewall filters, the server records, the monitor reads, the defender decides. Together they give an attacker several chances to fail and the company several chances to notice.",
      focus: ["firewall", "server", "monitor", "analyst"],
      badges: { firewall: "filters traffic", monitor: "reads the logs", analyst: "decides" },
    },
    {
      title: "Prevention: most attempts stop at the door",
      body: "The attacker tries to open a remote desktop connection. The firewall has a rule that closes that port to the internet, so the attempt goes nowhere and nobody needs to wake up. Good prevention is boring.",
      messages: [
        { from: "attacker", to: "firewall", label: "connect to port 3389", tone: "danger", blocked: true },
      ],
      badges: { firewall: "rule: remote desktop closed" },
      tones: { firewall: "safe" },
    },
    {
      title: "What must stay open gets abused",
      body: "The website has to accept visitors, so web traffic is allowed through. The attacker uses that open door to guess the admin password, hundreds of times. To the firewall each guess looks like an ordinary page request.",
      messages: [
        { from: "attacker", to: "firewall", label: "POST /login × 412", tone: "danger" },
        { from: "firewall", to: "server", label: "allowed: web traffic", tone: "warn" },
      ],
      badges: { server: "one guess worked" },
      tones: { server: "danger" },
    },
    {
      title: "The logs tell the story",
      body: "Every attempt left a line in the server's log. The monitor collects those lines and matches them against known patterns. A long run of failures from one address followed by a success is one of the oldest patterns there is.",
      messages: [{ from: "server", to: "monitor", label: "412 failures, then 1 success" }],
      badges: { monitor: "matches: password guessing" },
      code: {
        label: "Web server log",
        text: "02:11:07  198.51.100.23  POST /login  user=admin  401\n02:11:08  198.51.100.23  POST /login  user=admin  401\n          … 410 more …\n02:14:52  198.51.100.23  POST /login  user=admin  200",
      },
    },
    {
      title: "Detection: an alert reaches a person",
      body: "The monitor raises an alert. The defender's first job is triage: is this real? The address has never been seen before, the admin does not usually work at 2 am, and the guesses were a second apart. It is real.",
      messages: [
        { from: "monitor", to: "analyst", label: "ALERT: guessing, then a login", tone: "warn" },
      ],
      badges: { analyst: "02:15, triage" },
    },
    {
      title: "Containment: cut them off first",
      body: "Before understanding everything, the defender stops it getting worse: block the attacker's address, end the admin session and reset the password. A tidy investigation can wait three minutes. A connected attacker cannot.",
      messages: [
        { from: "analyst", to: "firewall", label: "block 198.51.100.23", tone: "safe" },
        { from: "analyst", to: "server", label: "end session, reset password", tone: "safe" },
        { from: "attacker", to: "firewall", label: "next request", tone: "danger", blocked: true },
      ],
      tones: { firewall: "safe" },
    },
    {
      title: "Investigate, then recover",
      body: "With the attacker out, the defender reads what they did while inside: which pages they opened, whether they changed anything, whether they left a way back in such as a new account. Then anything they touched is put right.",
      messages: [
        { from: "analyst", to: "server", label: "what did admin do after 02:14?" },
        { from: "server", to: "analyst", label: "opened customer page, changed nothing" },
      ],
      badges: { server: "no new accounts" },
    },
    {
      title: "Close the gap for good",
      body: "The last question is why it worked. Nothing limited the number of guesses and the password was the only check. The defender has both fixed. When the same attack returns from a new address, it stops after five tries.",
      messages: [
        { from: "analyst", to: "server", label: "add lockout + second factor", tone: "safe" },
        { from: "attacker", to: "firewall", label: "new address, same trick", tone: "danger" },
        { from: "firewall", to: "server", label: "POST /login", tone: "warn" },
      ],
      badges: { server: "locked after 5 tries" },
      tones: { server: "safe" },
    },
  ],
  terms: [
    {
      term: "Defensive security",
      meaning:
        "Preventing attacks, detecting the ones that get through, and responding to them. Often called the blue team.",
    },
    {
      term: "SOC",
      meaning:
        "Security operations centre: the team, and often the room, that watches an organisation's systems and handles alerts.",
    },
    {
      term: "SIEM",
      meaning:
        "Security information and event management: software that gathers logs from many systems and raises alerts on suspicious patterns.",
    },
    {
      term: "Triage",
      meaning:
        "Deciding quickly which alerts are real attacks and which are false alarms, so effort goes where it matters.",
    },
    {
      term: "Incident response",
      meaning:
        "The planned sequence for handling an attack: contain it, investigate it, recover from it, learn from it.",
    },
  ],
  lab: {
    id: "soc-triage",
    title: "Work the night shift",
    goal: "Sort real alerts from false alarms, block the attacker at the firewall, and choose the next containment step.",
  },
  quiz: [
    {
      question: "Why can a firewall alone not stop password guessing against a public website?",
      options: [
        "The site has to accept web traffic, and each guess looks like web traffic",
        "Firewalls cannot see where traffic comes from",
        "Firewalls only inspect traffic leaving the company",
      ],
      answer: 0,
      why: "A firewall filters by address and port. The guesses arrive on the same port as every customer, so something behind the firewall has to count them.",
    },
    {
      question: "Which pattern in a login log most deserves an alert?",
      options: [
        "One failed login followed by a success from the office",
        "A member of staff signing in at the usual time",
        "Hundreds of failures from one address, then a success",
      ],
      answer: 2,
      why: "Many failures followed by a success is what a guessing attack that finally worked looks like. The other two are ordinary life.",
    },
    {
      question:
        "A defender confirms that an attacker is signed in as admin right now. What comes first?",
      options: [
        "Write the incident report while the details are fresh",
        "Cut off the attacker's access",
        "Work out who the attacker is",
      ],
      answer: 1,
      why: "Containment comes first. Every minute the session stays open is another minute of damage; the report and the investigation can follow.",
    },
  ],
  resources: [
    {
      label: "UK NCSC: incident management guidance",
      url: "https://www.ncsc.gov.uk/collection/incident-management",
    },
  ],
  room: "Defensive Security Intro",
};
