import type { Lesson } from "../types";

export const tls: Lesson = {
  slug: "tls-handshake",
  title: "The TLS handshake",
  summary:
    "What happens in the moment before the padlock appears: two hellos, one certificate, and a key nobody ever sends.",
  minutes: 11,
  overview: [
    "HTTPS is ordinary HTTP carried inside TLS, Transport Layer Security. TLS gives a connection three things at once: nobody on the path can read it, nobody can change it without being noticed, and the browser knows which server it is really talking to.",
    "All of that is arranged in a short handshake before any page data moves. The browser and server exchange hellos, the server proves its identity with a certificate, and both sides work out the same session key without ever sending it. The modern version, TLS 1.3, does this in a single round trip.",
    "The certificate is the part people skip, and it is the part that stops impersonation. It ties a public key to a domain name and is signed by a certificate authority that browsers already trust. If any check on it fails, the browser shows a warning, and that warning means exactly what it says.",
  ],
  takeaways: [
    "TLS gives confidentiality, integrity and server authentication.",
    "The certificate binds a domain name to a public key and is signed by a trusted certificate authority.",
    "The browser checks the name, the dates and the signature chain. Any failure is a real warning.",
    "The padlock means the connection to that domain is private. It does not mean the site is honest.",
  ],
  actors: [
    {
      id: "browser",
      name: "Browser",
      icon: "browser",
      x: 12,
      y: 50,
      role: "Starts the handshake and checks the server's certificate against its built-in list of trusted authorities.",
    },
    {
      id: "server",
      name: "Web server",
      short: "Server",
      icon: "server",
      x: 88,
      y: 50,
      role: "Holds the site's certificate and the private key that matches it.",
    },
    {
      id: "ca",
      name: "Certificate authority",
      short: "CA",
      icon: "certificate",
      x: 50,
      y: 14,
      role: "An organisation browsers trust to check who controls a domain before signing a certificate for it.",
    },
    {
      id: "eve",
      name: "Eavesdropper",
      short: "Eve",
      icon: "attacker",
      x: 50,
      y: 86,
      role: "Anyone on the path: the Wi-Fi owner, an internet provider, another guest on the network.",
      hostile: true,
    },
  ],
  steps: [
    {
      title: "Without TLS: plain HTTP",
      body: "On an http:// page the login form travels as readable text. Anyone on the path sees the password, and could change the page on its way back.",
      messages: [
        { from: "browser", to: "server", label: "POST /login  pass=sunshine42" },
        { from: "browser", to: "eve", label: "copy: pass=sunshine42", tone: "danger", dashed: true },
      ],
    },
    {
      title: "Before any visit: the certificate is issued",
      body: "Long before you arrive, the site's owner proved to a certificate authority that they control the domain. The authority signed a certificate saying: this public key belongs to shop.northwind.example.",
      messages: [{ from: "ca", to: "server", label: "signed certificate", tone: "muted" }],
      badges: { server: "certificate + private key" },
    },
    {
      title: "ClientHello",
      body: "The browser opens with the TLS versions and ciphers it supports, the name of the site it wants, and its half of a key exchange: a freshly generated public value.",
      messages: [{ from: "browser", to: "server", label: "ClientHello + key share" }],
      code: {
        label: "ClientHello (simplified)",
        text: "versions:    TLS 1.3\nciphers:     AES-256-GCM, ChaCha20\nserver name: shop.northwind.example\nkey share:   x25519  9a41…",
      },
    },
    {
      title: "ServerHello and certificate",
      body: "The server picks a cipher, sends its own half of the key exchange, and presents its certificate. It also signs the conversation so far with its private key, proving it really holds the key the certificate names.",
      messages: [
        { from: "server", to: "browser", label: "ServerHello + key share" },
        { from: "server", to: "browser", label: "certificate + signature" },
      ],
    },
    {
      title: "The browser checks the certificate",
      body: "Three questions. Is the name on the certificate the site I asked for? Is today inside its validity dates? Does its signature chain back to an authority in my trusted list? One “no” and the browser stops with a warning.",
      messages: [{ from: "ca", to: "browser", label: "CA public key (pre-installed)", tone: "muted", dashed: true }],
      badges: { browser: "name ✓  dates ✓  signature ✓" },
      tones: { browser: "safe" },
    },
    {
      title: "A key nobody sent",
      body: "Each side combines its own secret value with the other's public key share and arrives at the same session key. This is a Diffie-Hellman exchange. The eavesdropper saw both public shares and still cannot compute the key.",
      focus: ["browser", "server", "eve"],
      badges: {
        browser: "session key ready",
        server: "session key ready",
        eve: "saw both shares, no key",
      },
      tones: { browser: "safe", server: "safe" },
    },
    {
      title: "Finished",
      body: "Both sides send a short encrypted Finished message covering everything exchanged so far. If anyone altered a handshake message on the way, the check fails and the connection is dropped.",
      messages: [
        { from: "browser", to: "server", label: "Finished", tone: "safe", lock: true },
        { from: "server", to: "browser", label: "Finished", tone: "safe", lock: true },
      ],
    },
    {
      title: "Encrypted from here on",
      body: "The same login now crosses the network as ciphertext. The eavesdropper still sees that you are talking to this server and how much data moves, but nothing of what is said.",
      messages: [
        { from: "browser", to: "server", label: "a81f 77c0 e2…", tone: "safe", lock: true },
        { from: "browser", to: "eve", label: "copy: a81f 77c0 e2…", tone: "muted", dashed: true },
      ],
      badges: { eve: "unreadable" },
    },
    {
      title: "What the padlock does not promise",
      body: "TLS proves you are connected privately to the domain in the address bar. It says nothing about whether that domain is the one you meant. A phishing site at northwind-login.example can hold a perfectly valid certificate for its own name.",
      focus: ["browser"],
      badges: { browser: "still read the domain name" },
      tones: { browser: "warn" },
    },
  ],
  terms: [
    {
      term: "Certificate",
      meaning: "A signed document that ties a public key to one or more domain names, with a start and end date.",
    },
    {
      term: "Certificate authority (CA)",
      meaning: "A trusted organisation that verifies control of a domain and signs certificates for it.",
    },
    {
      term: "Root store",
      meaning: "The list of certificate authorities your browser or operating system trusts out of the box.",
    },
    {
      term: "Forward secrecy",
      meaning: "Using fresh key shares for every connection, so stealing the server's private key later does not unlock old recorded traffic.",
    },
  ],
  lab: {
    id: "cert-inspector",
    title: "Trust or reject?",
    goal: "Inspect four certificates the way a browser does and decide which one deserves the padlock.",
  },
  quiz: [
    {
      question: "What does a server's certificate prove?",
      options: [
        "That a trusted authority confirmed this public key belongs to this domain name",
        "That the site's owner is trustworthy",
        "That the site has no vulnerabilities",
      ],
      answer: 0,
      why: "A certificate is a statement about who controls a domain's key, nothing more. Honest and dishonest sites can both have one.",
    },
    {
      question: "An eavesdropper records the whole TLS 1.3 handshake. Why can't they compute the session key?",
      options: [
        "The key is sent encrypted with a password",
        "Each side mixes the other's public share with a secret value that never leaves it",
        "The handshake is too fast to record",
      ],
      answer: 1,
      why: "In a Diffie-Hellman exchange only public values cross the network. The session key needs one of the private values as well.",
    },
    {
      question: "Your browser warns that a certificate is for a different site name. What is the safe reading?",
      options: [
        "A harmless glitch; continue",
        "The site's encryption is stronger than usual",
        "You may not be talking to the site you asked for; stop",
      ],
      answer: 2,
      why: "A name mismatch means the server could not prove it is the domain you requested. That is precisely what interception looks like.",
    },
  ],
  resources: [
    {
      label: "Cloudflare: what happens in a TLS handshake?",
      url: "https://www.cloudflare.com/learning/ssl/what-happens-in-a-tls-handshake/",
    },
  ],
};
