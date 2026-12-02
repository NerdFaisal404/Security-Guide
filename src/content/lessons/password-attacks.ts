import type { Lesson } from "../types";

export const passwordAttacks: Lesson = {
  slug: "password-attacks-and-mfa",
  title: "Password attacks and MFA",
  summary:
    "Attackers rarely guess one account a million times. They try a million leaked passwords once each. See why reuse is the real weakness and what a second factor changes.",
  minutes: 9,
  overview: [
    "A password is a secret you know. The trouble is that people are bad at inventing secrets and worse at remembering many of them, so they pick familiar ones and use them everywhere. Attackers know this and build their methods around it.",
    "There are three main approaches at a login page. Brute force tries many passwords against one account. Password spraying tries one common password against many accounts, staying under any lockout limit. Credential stuffing takes email and password pairs leaked from one site and replays them on others.",
    "Multi-factor authentication, MFA, adds a second proof that is not a password: something you have, such as a phone or security key, or something you are, such as a fingerprint. A stolen password is then only half of what the attacker needs.",
  ],
  takeaways: [
    "Length beats cleverness: a long passphrase is stronger than a short string of symbols.",
    "Reuse is the biggest risk. One breached site exposes every account that shares the password.",
    "A password manager makes unique passwords practical.",
    "Turn on MFA everywhere it is offered, and never approve a sign-in prompt you did not start.",
  ],
  actors: [
    {
      id: "attacker",
      name: "Attacker",
      icon: "attacker",
      x: 12,
      y: 36,
      role: "Runs automated tools that submit sign-in attempts by the thousand.",
      hostile: true,
    },
    {
      id: "login",
      name: "Sign-in service",
      short: "Sign-in",
      icon: "app",
      x: 52,
      y: 36,
      role: "The login page and the logic behind it: checking passwords, counting failures, asking for a second factor.",
    },
    {
      id: "owner",
      name: "Account owner",
      short: "Owner",
      icon: "phone",
      x: 90,
      y: 36,
      role: "Maya and her phone. With MFA enabled, a sign-in needs her as well as her password.",
    },
    {
      id: "leak",
      name: "Leaked password list",
      short: "Leaked list",
      icon: "list",
      x: 12,
      y: 84,
      role: "Email and password pairs from past breaches of other sites, traded and combined into lists of billions.",
      hostile: true,
    },
  ],
  steps: [
    {
      title: "Guessing at the front door",
      body: "The simplest attack: pick an account and try the most common passwords one after another. Against a login page this is slow and noisy, but against “123456” it only has to work once.",
      messages: [
        { from: "attacker", to: "login", label: "admin / 123456, admin / password…", tone: "danger" },
        { from: "login", to: "attacker", label: "wrong password", tone: "muted" },
      ],
    },
    {
      title: "Spraying: one password, many accounts",
      body: "To avoid lockouts the attacker turns the attack sideways: one likely password, tried once against every employee. In a company of thousands, somebody chose the season and the year.",
      messages: [
        { from: "attacker", to: "login", label: "Winter2026! × 5,000 users", tone: "danger" },
        { from: "login", to: "attacker", label: "3 accounts signed in", tone: "danger" },
      ],
      tones: { login: "danger" },
    },
    {
      title: "Stuffing: other sites' leaks",
      body: "Years ago a forum Maya used was breached. Her email and password are in a list anyone can download. The attacker replays every pair in the list against this site. Maya used the same password here, so it works first time.",
      messages: [
        { from: "leak", to: "attacker", label: "2 billion email + password pairs", tone: "danger", dashed: true },
        { from: "attacker", to: "login", label: "maya@… / sunshine42", tone: "danger" },
        { from: "login", to: "attacker", label: "Welcome, Maya", tone: "danger" },
      ],
      tones: { login: "danger" },
    },
    {
      title: "Defence: slow the door",
      body: "The service limits how many attempts one source may make, adds delays after failures, and refuses passwords that already appear in breach lists. Automated guessing drops from thousands a second to a trickle.",
      messages: [
        { from: "attacker", to: "login", label: "attempt 11 of 100,000", tone: "danger", blocked: true },
        { from: "login", to: "attacker", label: "429 Too many attempts", tone: "safe" },
      ],
      badges: { login: "rate limit + breach check" },
      tones: { login: "safe" },
    },
    {
      title: "Defence: a different password everywhere",
      body: "Maya starts using a password manager. Every site now has its own long random password, so the pair leaked from the forum opens nothing else. The breach of one site stays the breach of one site.",
      messages: [
        { from: "attacker", to: "login", label: "maya@… / sunshine42", tone: "danger" },
        { from: "login", to: "attacker", label: "wrong password", tone: "safe" },
      ],
      badges: { owner: "password manager" },
      tones: { owner: "safe" },
    },
    {
      title: "Defence: a second factor",
      body: "Suppose the attacker does have the right password. With MFA the service then asks for proof from Maya's device. The attacker does not have her phone, and the sign-in stops there.",
      messages: [
        { from: "attacker", to: "login", label: "correct password", tone: "danger" },
        { from: "login", to: "owner", label: "approve this new sign-in?" },
        { from: "login", to: "attacker", label: "second factor required", tone: "safe" },
      ],
      badges: { owner: "taps “No, it's not me”" },
      tones: { owner: "safe" },
    },
    {
      title: "The attacker's answer: wear her down",
      body: "Some attackers trigger prompt after prompt, hoping the owner taps Approve to make them stop. This is MFA fatigue. Better systems ask you to type a number shown on the login screen, and the rule for people is simple: an unexpected prompt means someone has your password.",
      messages: [
        { from: "login", to: "owner", label: "approve? approve? approve?", tone: "warn" },
      ],
      badges: { owner: "deny, then change password" },
      tones: { owner: "warn" },
    },
  ],
  terms: [
    {
      term: "Credential stuffing",
      meaning: "Replaying username and password pairs leaked from one service against others, relying on reuse.",
    },
    {
      term: "Password spraying",
      meaning: "Trying a few common passwords against many accounts, to stay below lockout thresholds.",
    },
    {
      term: "Entropy",
      meaning: "A measure of how unpredictable a password is, in bits. Each extra bit doubles the number of guesses needed.",
    },
    {
      term: "MFA",
      meaning: "Multi-factor authentication: needing two different kinds of proof, such as a password and a device.",
    },
  ],
  lab: {
    id: "password-strength",
    title: "How long would it last?",
    goal: "Test passwords against three kinds of attacker and build one that survives an offline attack for a century.",
  },
  quiz: [
    {
      question: "An attacker tries the password “Winter2026!” once against every account in a company. What is this called?",
      options: ["Brute force", "Password spraying", "Credential stuffing"],
      answer: 1,
      why: "Spraying uses a few likely passwords across many accounts so that no single account sees enough failures to lock.",
    },
    {
      question: "Which habit does credential stuffing depend on?",
      options: ["Using the same password on more than one site", "Short passwords", "Writing passwords down"],
      answer: 0,
      why: "Stuffing replays real pairs from other breaches. It only works where the password was reused.",
    },
    {
      question: "Your phone shows a sign-in approval you did not request. What does it most likely mean?",
      options: [
        "A glitch; approve it to clear the notification",
        "Your phone needs an update",
        "Someone has your password and is trying to sign in",
      ],
      answer: 2,
      why: "The prompt only appears after the correct password is entered. Deny it and change the password.",
    },
  ],
  resources: [
    {
      label: "UK NCSC: setting up 2-step verification",
      url: "https://www.ncsc.gov.uk/guidance/setting-2-step-verification-2sv",
    },
    {
      label: "Have I Been Pwned: check whether your email is in a breach",
      url: "https://haveibeenpwned.com/",
    },
  ],
  room: "Become a Hacker",
};
