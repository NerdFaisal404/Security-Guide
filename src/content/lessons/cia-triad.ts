import type { Lesson } from "../types";

export const ciaTriad: Lesson = {
  slug: "cia-triad",
  title: "The CIA triad",
  summary:
    "Every attack breaks at least one of three things: secrecy, correctness or availability. Learn to name which.",
  minutes: 8,
  overview: [
    "Security is not one thing. When people say a system is “secure”, they mean three separate promises are being kept about its information. Only the right people can read it: confidentiality. Nobody has changed it without permission: integrity. It is there when it is needed: availability.",
    "Together these are the CIA triad, and they are the first tool to reach for when you look at any incident, any design or any news story about a breach. Ask which of the three was broken, and you already know what kind of defence was missing.",
    "This lesson follows one small message, a payment instruction from Maya to her bank, and breaks each promise in turn. After each attack you will see the standard defence that restores it.",
  ],
  takeaways: [
    "Confidentiality is about who can read. Encryption and access control protect it.",
    "Integrity is about who can change. Signatures, hashes and checks protect it.",
    "Availability is about being reachable. Redundancy, backups and rate limits protect it.",
    "Most real attacks break more than one: ransomware hits availability and, when data is also stolen, confidentiality.",
  ],
  actors: [
    {
      id: "maya",
      name: "Maya",
      icon: "user",
      x: 12,
      y: 34,
      role: "A customer sending a payment instruction. She stands for any legitimate user of a system.",
    },
    {
      id: "net",
      name: "The network",
      short: "Network",
      icon: "router",
      x: 50,
      y: 34,
      role: "Everything between sender and receiver: Wi-Fi, routers, cables, other people's equipment. Assume none of it is yours.",
    },
    {
      id: "bank",
      name: "Bank server",
      short: "Bank",
      icon: "server",
      x: 88,
      y: 34,
      role: "The system that holds the valuable data and acts on the message.",
    },
    {
      id: "eve",
      name: "Attacker",
      icon: "attacker",
      x: 50,
      y: 82,
      role: "Someone with access to part of the path. Depending on the step, they listen, alter or flood.",
      hostile: true,
    },
  ],
  steps: [
    {
      title: "A message crosses the network",
      body: "Maya tells her bank to pay Sam 100. The instruction leaves her phone, passes through equipment she does not control, and reaches the bank. Three promises have to hold along the way.",
      messages: [
        { from: "maya", to: "net", label: "Pay Sam 100" },
        { from: "net", to: "bank", label: "Pay Sam 100" },
      ],
    },
    {
      title: "Confidentiality broken: someone reads it",
      body: "The attacker sits on the path, for example on the same café Wi-Fi, and copies the message as it passes. Nothing is changed and nothing is delayed, so nobody notices. The secret is simply no longer secret.",
      messages: [
        { from: "maya", to: "net", label: "Pay Sam 100" },
        { from: "net", to: "eve", label: "copy: Pay Sam 100", tone: "danger", dashed: true },
        { from: "net", to: "bank", label: "Pay Sam 100" },
      ],
      badges: { eve: "knows who Maya pays" },
    },
    {
      title: "Defence: encrypt it",
      body: "Maya's app encrypts the message before it leaves. The attacker can still copy the bytes, but without the key they are noise. Encryption does not stop the copying; it makes the copy worthless.",
      messages: [
        { from: "maya", to: "net", label: "k7#Qz…9f", tone: "safe", lock: true },
        { from: "net", to: "eve", label: "copy: k7#Qz…9f", tone: "muted", dashed: true },
        { from: "net", to: "bank", label: "k7#Qz…9f", tone: "safe", lock: true },
      ],
      badges: { eve: "sees only noise", bank: "decrypts with its key" },
    },
    {
      title: "Integrity broken: someone changes it",
      body: "Now the attacker does more than listen. They intercept the instruction and rewrite it before passing it on. The bank receives a well-formed message and has no reason to doubt it.",
      messages: [
        { from: "maya", to: "net", label: "Pay Sam 100" },
        { from: "eve", to: "net", label: "rewrite it", tone: "danger" },
        { from: "net", to: "bank", label: "Pay Eve 9,000", tone: "danger" },
      ],
      tones: { net: "danger" },
    },
    {
      title: "Defence: sign it",
      body: "Maya's app attaches a signature computed from the message and a key only she holds. When the attacker changes a single character, the signature no longer matches and the bank refuses to act.",
      messages: [
        { from: "maya", to: "net", label: "Pay Sam 100 + signature", tone: "safe" },
        { from: "eve", to: "net", label: "rewrite it", tone: "danger" },
        { from: "net", to: "bank", label: "Pay Eve 9,000 + signature", tone: "danger" },
      ],
      badges: { bank: "signature mismatch: rejected" },
      tones: { bank: "safe" },
    },
    {
      title: "Availability broken: nobody gets through",
      body: "The attacker gives up on the message and goes after the service. Thousands of junk requests a second keep the bank's server busy, and Maya's real request times out. Nothing was read or changed, yet she still cannot pay.",
      messages: [
        { from: "eve", to: "bank", label: "junk × 50,000 / s", tone: "danger" },
        { from: "maya", to: "net", label: "Pay Sam 100" },
        { from: "net", to: "bank", label: "times out", blocked: true },
      ],
      badges: { bank: "overloaded" },
      tones: { bank: "danger" },
    },
    {
      title: "Defence: absorb and filter",
      body: "The bank puts filtering in front of its servers and runs more than one of them. Traffic that looks like a flood is dropped at the edge, and real requests still find a server with room.",
      messages: [
        { from: "eve", to: "bank", label: "junk × 50,000 / s", tone: "danger", blocked: true },
        { from: "maya", to: "net", label: "Pay Sam 100", tone: "safe" },
        { from: "net", to: "bank", label: "Pay Sam 100", tone: "safe" },
      ],
      badges: { bank: "rate limits + spare servers" },
      tones: { bank: "safe" },
    },
    {
      title: "Three questions for any incident",
      body: "Who could read it who should not have? Who could change it? Who was kept from using it? Almost every control you will meet in this course exists to protect one of those three answers.",
      focus: ["maya", "net", "bank"],
      badges: {
        maya: "confidentiality",
        net: "integrity",
        bank: "availability",
      },
    },
  ],
  terms: [
    {
      term: "Threat",
      meaning: "Something that could cause harm: a person, a piece of malware, a flood, a mistake.",
    },
    {
      term: "Vulnerability",
      meaning: "A weakness a threat can use, such as an unpatched server or a reused password.",
    },
    {
      term: "Risk",
      meaning: "How likely a threat is to use a vulnerability, multiplied by how bad the result would be.",
    },
    {
      term: "Control",
      meaning: "Anything that reduces risk: a technical measure, a process or a rule.",
    },
  ],
  lab: {
    id: "cia-sorter",
    title: "Sort the incidents",
    goal: "Read six short incident reports and decide which promise each one broke.",
  },
  quiz: [
    {
      question: "A student changes their own grade in the school database. Which property was broken?",
      options: ["Confidentiality", "Integrity", "Availability"],
      answer: 1,
      why: "The data was altered without permission. Nobody learned a secret and the system stayed up, so this is integrity.",
    },
    {
      question: "Encrypting a laptop's disk mainly protects which property if the laptop is stolen?",
      options: ["Confidentiality", "Integrity", "Availability"],
      answer: 0,
      why: "The thief has the hardware but cannot read the data. The owner has still lost access to the laptop, so availability is not helped.",
    },
    {
      question: "Which control is aimed at availability?",
      options: [
        "A digital signature on software updates",
        "Regular, tested backups stored offline",
        "Two-factor authentication on email",
      ],
      answer: 1,
      why: "Backups let you bring data back after loss or ransomware. Signatures protect integrity; two-factor protects against unauthorised access.",
    },
  ],
  resources: [
    {
      label: "NIST glossary: confidentiality",
      url: "https://csrc.nist.gov/glossary/term/confidentiality",
    },
  ],
  room: "The CIA Triad",
};
