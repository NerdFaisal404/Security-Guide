import type { Lesson } from "../types";

export const encryption: Lesson = {
  slug: "encryption-keys",
  title: "Encryption: shared keys and key pairs",
  summary:
    "One key is fast but has to be shared first. Two keys solve the sharing problem. Real systems use both.",
  minutes: 10,
  overview: [
    "Encryption scrambles a message so that only someone with the right key can turn it back. The method is public; all of the secrecy lives in the key. That is why a cipher with only 25 possible keys is a toy, and one with 2 to the power 256 possible keys protects banks.",
    "There are two families. In symmetric encryption both sides use the same key to lock and unlock. It is fast, but the two sides must somehow agree on that key without anyone overhearing. In asymmetric, or public-key, encryption each person has a pair: a public key anyone may use to lock a message, and a private key that alone can unlock it.",
    "Neither is enough alone. Public-key maths is slow, and symmetric keys are hard to deliver. So almost every secure connection you use does the same two-step: use a key pair to agree on a fresh symmetric key, then use that key for everything else.",
  ],
  takeaways: [
    "Symmetric: one shared key, fast, used for the bulk of the data (AES, ChaCha20).",
    "Asymmetric: a public key to encrypt or verify, a private key to decrypt or sign (RSA, elliptic curves).",
    "The hard problem is getting keys to the right party. Public keys can be sent in the open.",
    "A signature is the pair used the other way round: made with the private key, checked with the public key.",
  ],
  actors: [
    {
      id: "alice",
      name: "Alice",
      icon: "user",
      x: 12,
      y: 34,
      role: "Wants to send Bob a private message across a network she does not trust.",
    },
    {
      id: "bob",
      name: "Bob",
      icon: "user",
      x: 88,
      y: 34,
      role: "The intended reader. Later, the owner of a public and private key pair.",
    },
    {
      id: "eve",
      name: "Eve",
      icon: "attacker",
      x: 50,
      y: 82,
      role: "An eavesdropper who receives a copy of everything sent between Alice and Bob.",
      hostile: true,
    },
  ],
  steps: [
    {
      title: "In the clear",
      body: "Alice sends Bob a message as plain text. Eve, listening on the network, gets a perfect copy. This is how most early internet protocols worked, and some still do.",
      messages: [
        { from: "alice", to: "bob", label: "Meet at 9" },
        { from: "alice", to: "eve", label: "copy: Meet at 9", tone: "danger", dashed: true },
      ],
    },
    {
      title: "Symmetric: one shared key",
      body: "Alice and Bob both hold the same secret key. Alice encrypts with it, Bob decrypts with it. Eve still gets her copy, but without the key it is unreadable.",
      messages: [
        { from: "alice", to: "bob", label: "x9$Lq2…", tone: "safe", lock: true },
        { from: "alice", to: "eve", label: "copy: x9$Lq2…", tone: "muted", dashed: true },
      ],
      badges: { alice: "has key K", bob: "has key K", eve: "no key: unreadable" },
    },
    {
      title: "The catch: how did Bob get the key?",
      body: "If Alice sends the key over the same network, Eve copies that too and can read everything that follows. Symmetric encryption only moves the problem: now the key is the secret that must be delivered safely.",
      messages: [
        { from: "alice", to: "bob", label: "here is key K" },
        { from: "alice", to: "eve", label: "copy: key K", tone: "danger", dashed: true },
      ],
      badges: { eve: "has key K too" },
      tones: { eve: "danger" },
    },
    {
      title: "Asymmetric: a pair of keys",
      body: "Bob generates two linked keys. What one locks, only the other unlocks. He keeps the private key to himself and publishes the public key. Eve is welcome to a copy: a public key cannot decrypt anything.",
      messages: [
        { from: "bob", to: "alice", label: "Bob's public key" },
        { from: "bob", to: "eve", label: "copy: public key", tone: "muted", dashed: true },
      ],
      badges: { bob: "keeps private key" },
    },
    {
      title: "Lock with the public key",
      body: "Alice encrypts her message with Bob's public key. Only Bob's private key can open it. No secret was ever sent across the network, so there was nothing for Eve to steal.",
      messages: [
        { from: "alice", to: "bob", label: "encrypted for Bob", tone: "safe", lock: true },
        { from: "alice", to: "eve", label: "copy: unreadable", tone: "muted", dashed: true },
      ],
      badges: { bob: "opens with private key", eve: "public key cannot decrypt" },
      tones: { bob: "safe" },
    },
    {
      title: "Hybrid: the best of both",
      body: "Public-key operations are slow, so real protocols use them once. Alice picks a random session key, sends it locked with Bob's public key, and both switch to fast symmetric encryption. This is the core of TLS, which protects every HTTPS page.",
      messages: [
        { from: "alice", to: "bob", label: "session key, locked", tone: "safe", lock: true },
        { from: "alice", to: "bob", label: "fast symmetric data", tone: "safe", lock: true },
      ],
      badges: { alice: "session key S", bob: "session key S" },
    },
    {
      title: "Signatures: the pair in reverse",
      body: "Bob can also use his private key to sign a message. Anyone with his public key can check the signature, and only Bob could have made it. That proves who sent a message and that it was not changed: integrity, from the same maths.",
      messages: [
        { from: "bob", to: "alice", label: "message + Bob's signature", tone: "safe" },
        { from: "eve", to: "alice", label: "forged message", tone: "danger", blocked: true },
      ],
      badges: { alice: "verifies with public key" },
      tones: { alice: "safe" },
    },
  ],
  terms: [
    {
      term: "Plaintext / ciphertext",
      meaning: "The readable message before encryption, and the scrambled result after.",
    },
    {
      term: "Key space",
      meaning: "The number of possible keys. A 128-bit key has about 340 billion billion billion billion possibilities.",
    },
    {
      term: "Brute force",
      meaning: "Trying every possible key until one works. Only practical when the key space is small.",
    },
    {
      term: "Session key",
      meaning: "A symmetric key made for one conversation and thrown away afterwards.",
    },
  ],
  lab: {
    id: "cipher-playground",
    title: "Break a weak cipher",
    goal: "Encrypt a message with a shift cipher, then crack an intercepted one by trying every key.",
  },
  quiz: [
    {
      question: "Alice wants to send Bob a message only he can read. Which key does she encrypt with?",
      options: ["Her own private key", "Bob's public key", "Bob's private key"],
      answer: 1,
      why: "Anything locked with Bob's public key can only be opened with his private key, which only he holds.",
    },
    {
      question: "Why do protocols like TLS switch to symmetric encryption after the start?",
      options: [
        "Symmetric encryption is much faster for large amounts of data",
        "Asymmetric encryption is less secure",
        "Symmetric keys never need to be kept secret",
      ],
      answer: 0,
      why: "Public-key operations are expensive. They are used to agree on a session key, and fast symmetric ciphers do the rest.",
    },
    {
      question: "What makes a shift cipher with 25 possible keys useless?",
      options: [
        "The algorithm is public",
        "The key space is small enough to try every key",
        "It only works on capital letters",
      ],
      answer: 1,
      why: "A public algorithm is normal and fine. The weakness is that an attacker can try all 25 keys in seconds.",
    },
  ],
  resources: [
    {
      label: "MDN glossary: public-key cryptography",
      url: "https://developer.mozilla.org/en-US/docs/Glossary/Public-key_cryptography",
    },
  ],
  room: "Cryptography Concepts",
};
