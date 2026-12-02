import type { Lesson } from "../types";

export const dns: Lesson = {
  slug: "dns-resolution",
  title: "How DNS finds a website",
  summary:
    "Names are for people; networks need numbers. Follow one lookup through four servers, then see how a forged answer sends you somewhere else.",
  minutes: 9,
  overview: [
    "Computers reach each other by IP address, but nobody types 203.0.113.10 into a browser. The Domain Name System, DNS, is the directory that turns a name such as shop.northwind.example into the address behind it.",
    "No single server knows every name. The lookup is a short chain of referrals: a root server points to the servers for the top-level domain, those point to the servers for the specific domain, and those give the final answer. A resolver, usually run by your internet provider or your company, does the asking for you and remembers the answer for a while.",
    "Because nearly every connection starts with a DNS lookup, it is a favourite target. Whoever controls the answer controls where you go. And because the name is all a person sees, a name that merely looks right is often enough to fool them.",
  ],
  takeaways: [
    "A resolver walks from root, to top-level domain, to the domain's own authoritative server.",
    "Answers are cached for the time given by the TTL, which makes lookups fast and poisoned answers sticky.",
    "Classic DNS is neither encrypted nor signed: anyone on the path can read it, and a forged answer can be accepted.",
    "Read domain names from the right. The part just before the top-level domain is the one that was registered.",
  ],
  actors: [
    {
      id: "laptop",
      name: "Your laptop",
      short: "Laptop",
      icon: "laptop",
      x: 10,
      y: 50,
      role: "Wants to open a site by name. It checks its own cache, then asks the resolver.",
    },
    {
      id: "resolver",
      name: "Resolver",
      icon: "globe",
      x: 38,
      y: 50,
      role: "The server that does the legwork. It asks the other servers in turn, returns the final answer and caches it.",
    },
    {
      id: "root",
      name: "Root server",
      short: "Root",
      icon: "server",
      x: 85,
      y: 16,
      role: "The top of the tree. It does not know the address, only which servers handle each top-level domain such as .com or .example.",
    },
    {
      id: "tld",
      name: "TLD server",
      short: "TLD",
      icon: "server",
      x: 85,
      y: 50,
      role: "Handles one top-level domain. It knows which name servers are responsible for each domain registered under it.",
    },
    {
      id: "auth",
      name: "Authoritative server",
      short: "Authoritative",
      icon: "server",
      x: 85,
      y: 84,
      role: "Run by, or for, the domain's owner. It holds the real records and gives the final answer.",
    },
    {
      id: "attacker",
      name: "Attacker",
      icon: "attacker",
      x: 38,
      y: 88,
      role: "Tries to get a false answer accepted, or registers a name that looks like the real one.",
      hostile: true,
    },
  ],
  steps: [
    {
      title: "A name needs an address",
      body: "You type shop.northwind.example. Your laptop looks in its own cache first. It has not visited this site recently, so it has to ask.",
      focus: ["laptop"],
      badges: { laptop: "shop.northwind.example = ?" },
    },
    {
      title: "Ask the resolver",
      body: "The laptop sends one question to its configured resolver and waits. Everything that follows is the resolver's work.",
      messages: [{ from: "laptop", to: "resolver", label: "A shop.northwind.example ?" }],
    },
    {
      title: "Root: “ask the .example servers”",
      body: "The resolver starts at the top. A root server does not know the address, but it knows who is in charge of everything ending in .example, and refers the resolver there.",
      messages: [
        { from: "resolver", to: "root", label: "shop.northwind.example ?" },
        { from: "root", to: "resolver", label: "ask the .example servers", tone: "muted" },
      ],
    },
    {
      title: "TLD: “ask northwind's name server”",
      body: "The top-level domain server knows which name servers the owner of northwind.example registered, and refers the resolver one step further down.",
      messages: [
        { from: "resolver", to: "tld", label: "shop.northwind.example ?" },
        { from: "tld", to: "resolver", label: "ask ns1.northwind.example", tone: "muted" },
      ],
    },
    {
      title: "Authoritative: the real answer",
      body: "The domain's own server holds the record and answers with the address and a TTL: how many seconds the answer may be reused.",
      messages: [
        { from: "resolver", to: "auth", label: "shop.northwind.example ?" },
        { from: "auth", to: "resolver", label: "203.0.113.10  TTL 300", tone: "safe" },
      ],
    },
    {
      title: "Answer delivered and remembered",
      body: "The resolver passes the address to your laptop and keeps a copy for 300 seconds. Anyone else who asks in that time gets the cached answer immediately. Your browser can now open a connection to 203.0.113.10.",
      messages: [{ from: "resolver", to: "laptop", label: "203.0.113.10", tone: "safe" }],
      badges: { resolver: "cached for 300 s", laptop: "connects to 203.0.113.10" },
    },
    {
      title: "Attack: a forged answer",
      body: "Classic DNS answers are not signed. If an attacker gets a fake reply accepted before the real one arrives, the resolver caches the wrong address and hands it to everyone who asks: cache poisoning. Users type the right name and land on the attacker's server.",
      messages: [
        { from: "attacker", to: "resolver", label: "forged: 198.51.100.66", tone: "danger" },
        { from: "resolver", to: "laptop", label: "198.51.100.66", tone: "danger" },
      ],
      badges: { resolver: "poisoned cache" },
      tones: { resolver: "danger" },
    },
    {
      title: "Defences, and the cheaper trick",
      body: "DNSSEC lets resolvers verify signed answers, and DNS over HTTPS or TLS hides lookups from eavesdroppers. But attackers rarely need to break DNS. They register a name that looks right, such as northwind-login.example, and DNS faithfully resolves it. Reading names carefully is your part of the defence.",
      messages: [
        { from: "auth", to: "resolver", label: "answer + signature", tone: "safe" },
        { from: "attacker", to: "resolver", label: "forged answer", tone: "danger", blocked: true },
      ],
      badges: { resolver: "checks DNSSEC signature" },
      tones: { resolver: "safe" },
    },
  ],
  terms: [
    {
      term: "A record",
      meaning: "The DNS record that maps a name to an IPv4 address. AAAA does the same for IPv6.",
    },
    {
      term: "TTL",
      meaning: "Time to live: how long, in seconds, a resolver may reuse an answer before asking again.",
    },
    {
      term: "Registrable domain",
      meaning: "The name someone actually bought, such as northwind.example. Everything to the left of it is a subdomain the owner controls.",
    },
    {
      term: "Typosquatting",
      meaning: "Registering a misspelt or lookalike version of a well-known name to catch mistakes and support phishing.",
    },
  ],
  lab: {
    id: "lookalike-domains",
    title: "Genuine or lookalike?",
    goal: "Six links claim to belong to northwind.example. Decide which ones really do.",
  },
  quiz: [
    {
      question: "Which server gives the final IP address for a name?",
      options: ["The root server", "The TLD server", "The domain's authoritative server"],
      answer: 2,
      why: "Root and TLD servers only refer the resolver onwards. The authoritative server holds the actual record.",
    },
    {
      question: "Who owns the site at https://northwind.example.account-check.net/login ?",
      options: [
        "Whoever owns northwind.example",
        "Whoever owns account-check.net",
        "Whoever owns example.account",
      ],
      answer: 1,
      why: "Read from the right: the registrable domain is account-check.net. Everything before it is a subdomain its owner made up.",
    },
    {
      question: "Why does a poisoned cache entry affect many users?",
      options: [
        "Because the resolver hands the cached answer to everyone until the TTL runs out",
        "Because it changes the records on the authoritative server",
        "Because it infects each user's laptop",
      ],
      answer: 0,
      why: "The false answer lives in the resolver's cache. Every client of that resolver receives it until it expires.",
    },
  ],
  resources: [
    {
      label: "Cloudflare: what is DNS?",
      url: "https://www.cloudflare.com/learning/dns/what-is-dns/",
    },
  ],
};
