import type { Lesson } from "../types";

export const phishing: Lesson = {
  slug: "phishing",
  title: "Anatomy of a phishing attack",
  summary:
    "No exploit, no malware: an email, a lookalike page and a person in a hurry. Follow the attack from first message to stolen account.",
  minutes: 9,
  overview: [
    "Phishing is the most common way into an organisation, and it needs no technical flaw at all. The attacker sends a message that appears to come from someone the target trusts and asks for something reasonable: sign in, confirm a payment, open a document.",
    "It works because it attacks attention rather than software. The message arrives when you are busy, it carries a deadline, and the page it leads to looks exactly like the real one, because copying a login page takes minutes.",
    "The defences come in layers. Mail filtering removes most of it. Careful reading catches some of the rest. Sign-in methods that are bound to the real site, such as passkeys, make a stolen password useless. And quick reporting turns one person's near miss into a warning for everyone.",
  ],
  takeaways: [
    "Phishing targets people: trust, urgency and routine.",
    "Check the sender's actual address and the link's actual destination, not the display name or the link text.",
    "One-time codes can be relayed by a fake page in real time. Passkeys and security keys cannot.",
    "Reporting a suspicious message quickly, even after clicking, is one of the most useful things you can do.",
  ],
  actors: [
    {
      id: "employee",
      name: "Employee",
      icon: "user",
      x: 50,
      y: 18,
      role: "The target: a busy person with an inbox and access to company systems.",
    },
    {
      id: "attacker",
      name: "Attacker",
      icon: "attacker",
      x: 12,
      y: 58,
      role: "Sends the lure and collects what comes back. Often working from a kit bought online.",
      hostile: true,
    },
    {
      id: "real",
      name: "Company sign-in",
      short: "Real sign-in",
      icon: "building",
      x: 88,
      y: 58,
      role: "The genuine login page at sso.northwind.example, the door the attacker actually wants to open.",
    },
    {
      id: "fake",
      name: "Fake sign-in page",
      short: "Fake page",
      icon: "fake-site",
      x: 50,
      y: 86,
      role: "A copy of the real page hosted on a lookalike domain. Everything typed into it goes to the attacker.",
      hostile: true,
    },
  ],
  steps: [
    {
      title: "Homework first",
      body: "Before sending anything, the attacker reads what is public: staff names from a professional network, the email format from a press release, the sign-in page's look, the name of the IT help desk.",
      focus: ["attacker"],
      badges: { attacker: "names, email format, logo" },
    },
    {
      title: "The lure",
      body: "An email arrives that looks like it is from IT: your password expires today, sign in to keep your access. It has the company logo, a deadline and a button. The sender's address is close to right.",
      messages: [{ from: "attacker", to: "employee", label: "“Password expires today”", tone: "danger" }],
      code: {
        label: "What the header really says",
        text: "From:    IT Help Desk <helpdesk@northwind-support.example>\nSubject: Action required: password expires in 2 hours",
      },
    },
    {
      title: "The click",
      body: "The button's text says “northwind.example sign-in”. The link behind it goes somewhere else. The page that opens is a pixel-perfect copy of the real login, served from the attacker's domain.",
      messages: [{ from: "employee", to: "fake", label: "opens sso-northwind.example", tone: "warn" }],
    },
    {
      title: "The handover",
      body: "The employee types their username and password. The fake page records both, then shows an error or forwards them to the real site so nothing seems wrong.",
      messages: [
        { from: "employee", to: "fake", label: "username + password", tone: "danger" },
        { from: "fake", to: "attacker", label: "captured credentials", tone: "danger" },
      ],
    },
    {
      title: "The attacker signs in",
      body: "Minutes later the attacker uses the password on the real sign-in page. To the company's systems this is a normal login by a real employee.",
      messages: [{ from: "attacker", to: "real", label: "signs in as the employee", tone: "danger" }],
      tones: { real: "danger" },
    },
    {
      title: "A one-time code does not save you",
      body: "If the account asks for a six-digit code, the fake page asks for it too and the attacker types it into the real site within seconds. Codes from texts or apps prove you have the phone; they do not prove which website you are giving them to.",
      messages: [
        { from: "employee", to: "fake", label: "code 493 021", tone: "danger" },
        { from: "fake", to: "attacker", label: "code 493 021", tone: "danger" },
        { from: "attacker", to: "real", label: "password + code", tone: "danger" },
      ],
    },
    {
      title: "Sign-in that is tied to the real site",
      body: "A passkey or hardware security key checks the address of the page asking for it. On the lookalike domain it simply has nothing to offer. The attacker gets a password that is useless without the second step.",
      messages: [
        { from: "employee", to: "fake", label: "passkey: wrong site", tone: "safe", blocked: true },
        { from: "attacker", to: "real", label: "password only", tone: "danger", blocked: true },
      ],
      tones: { real: "safe" },
    },
    {
      title: "Report it",
      body: "The employee notices the address, closes the page and reports the email. The security team blocks the domain, removes the message from other inboxes and resets any password that was entered. Speed matters more than embarrassment.",
      focus: ["employee"],
      badges: { employee: "reported in 3 minutes" },
      tones: { employee: "safe" },
    },
  ],
  terms: [
    {
      term: "Spear phishing",
      meaning: "Phishing aimed at one person or team, written using details about them. Far more convincing than bulk mail.",
    },
    {
      term: "Pretext",
      meaning: "The cover story: IT support, a supplier chasing an invoice, a delivery that needs rescheduling.",
    },
    {
      term: "Display name",
      meaning: "The friendly name a mail app shows for a sender. Anyone can set it to anything; the address behind it is what counts.",
    },
    {
      term: "Passkey",
      meaning: "A sign-in credential stored on your device that only works on the site it was created for, so it cannot be phished.",
    },
  ],
  lab: {
    id: "phish-spotter",
    title: "Find the red flags",
    goal: "An email has landed in your inbox. Click every part of it that should make you suspicious.",
  },
  quiz: [
    {
      question: "An email shows the sender as “IT Help Desk”. What should you check?",
      options: [
        "Whether the logo looks right",
        "The actual email address behind the display name",
        "Whether the email has a signature",
      ],
      answer: 1,
      why: "Display names and logos are trivial to copy. The domain of the real address is much harder to fake.",
    },
    {
      question: "Why can a fake login page defeat a six-digit one-time code?",
      options: [
        "It asks for the code and the attacker enters it on the real site straight away",
        "It can guess the code",
        "One-time codes never expire",
      ],
      answer: 0,
      why: "The victim types the code into the fake page, and the attacker relays it within its short lifetime.",
    },
    {
      question: "You entered your password on a page and then realised it was fake. What is the best next step?",
      options: [
        "Say nothing and hope",
        "Delete the email",
        "Change the password and report it to the security team immediately",
      ],
      answer: 2,
      why: "A fast report lets the team reset sessions, block the domain and warn others. Minutes matter.",
    },
  ],
  resources: [
    {
      label: "UK NCSC: how to spot and report phishing",
      url: "https://www.ncsc.gov.uk/collection/phishing-scams",
    },
  ],
  room: "Become a Hacker",
};
