import type { Lesson } from "../types";

export const hashing: Lesson = {
  slug: "hashing-passwords",
  title: "Hashing and password storage",
  summary:
    "A good site never knows your password. See how it checks one anyway, and what an attacker can do with a stolen database.",
  minutes: 10,
  overview: [
    "A hash function turns any input into a short, fixed-length fingerprint. The same input always gives the same fingerprint, a tiny change gives a completely different one, and there is no way to run it backwards. Hashing is not encryption: there is no key and nothing to decrypt.",
    "That one-way property is what makes safe password storage possible. The site stores only the fingerprint. When you log in, it hashes what you typed and compares fingerprints. The password itself is never written down.",
    "Databases get stolen, so the question is what the thief can do with the fingerprints. If the hash is fast and unsalted, the answer is: guess billions of passwords a second and look for matches. Salting and deliberately slow hash functions exist to make that guessing expensive.",
  ],
  takeaways: [
    "Hashes are one-way and deterministic: same input, same output, no way back.",
    "Sites should store a salted, slow hash of each password, never the password.",
    "A salt is a random value per user. It makes identical passwords hash differently and defeats precomputed tables.",
    "Use password hashing functions built to be slow (Argon2, bcrypt, scrypt), not general-purpose ones like SHA-256.",
  ],
  actors: [
    {
      id: "user",
      name: "Maya",
      icon: "user",
      x: 10,
      y: 34,
      role: "A user creating an account and later logging in. She types her password; that is all she ever sends.",
    },
    {
      id: "app",
      name: "App server",
      short: "App",
      icon: "app",
      x: 46,
      y: 34,
      role: "The site's code. It hashes passwords on the way in and compares hashes at login.",
    },
    {
      id: "db",
      name: "Database",
      icon: "database",
      x: 86,
      y: 34,
      role: "Stores one row per user. Whatever is in the password column is what a thief gets.",
    },
    {
      id: "attacker",
      name: "Attacker",
      icon: "attacker",
      x: 66,
      y: 84,
      role: "Has stolen a copy of the database and works on it offline, with no login page to slow them down.",
      hostile: true,
    },
  ],
  steps: [
    {
      title: "The wrong way: store it as typed",
      body: "Maya signs up and the site saves her password exactly as she typed it. Anyone who can read the table, whether an intruder, a careless backup or a curious employee, now has every user's password.",
      messages: [
        { from: "user", to: "app", label: "password: sunshine42" },
        { from: "app", to: "db", label: "store: sunshine42", tone: "danger" },
      ],
      badges: { db: "maya | sunshine42" },
      tones: { db: "danger" },
    },
    {
      title: "Hash it first",
      body: "Instead, the app runs the password through a hash function and stores only the result. The function is one-way: nothing can turn the fingerprint back into “sunshine42”.",
      messages: [
        { from: "user", to: "app", label: "password: sunshine42" },
        { from: "app", to: "db", label: "store: 473f…907d", tone: "safe" },
      ],
      badges: { app: "hash(sunshine42)", db: "maya | 473f…907d" },
    },
    {
      title: "Logging in without knowing the password",
      body: "Maya comes back and types her password. The app hashes what she typed and compares it with the stored fingerprint. Equal fingerprints mean the right password. The site verified it without ever keeping it.",
      messages: [
        { from: "user", to: "app", label: "password: sunshine42" },
        { from: "db", to: "app", label: "stored: 473f…907d", tone: "muted" },
        { from: "app", to: "user", label: "welcome back", tone: "safe" },
      ],
      badges: { app: "hashes match" },
      tones: { app: "safe" },
    },
    {
      title: "The database is stolen",
      body: "Through a bug or a leaked backup, an attacker copies the user table. There are no passwords in it, only fingerprints. The question now is how hard those are to reverse by guessing.",
      messages: [{ from: "db", to: "attacker", label: "every user's hash", tone: "danger" }],
      tones: { db: "danger" },
    },
    {
      title: "Guessing at ten billion a second",
      body: "The attacker cannot reverse a hash, but can hash guesses and compare. A fast function like SHA-256 runs billions of times a second on a graphics card. Common passwords fall at once, and because equal passwords give equal hashes, cracking one cracks every user who chose it.",
      focus: ["attacker"],
      badges: { attacker: "hash(guess) = stolen hash?" },
      code: {
        label: "Offline guessing",
        text: "hash(123456)      no match\nhash(password)    no match\nhash(sunshine42)  MATCH  → maya, tom, li",
      },
    },
    {
      title: "Add salt",
      body: "For each user the app generates a random salt, hashes salt and password together, and stores the salt beside the hash. Two users with the same password now have different fingerprints, and tables of precomputed hashes are useless.",
      messages: [{ from: "app", to: "db", label: "salt + hash(salt + password)", tone: "safe" }],
      badges: { app: "new random salt: r8Kq", db: "maya | r8Kq | 91fe…c2d0" },
    },
    {
      title: "Make it slow on purpose",
      body: "Finally the app uses a function designed for passwords, such as Argon2 or bcrypt, tuned to take around a tenth of a second. One login does not notice. An attacker making billions of guesses does: ten billion a second becomes a few thousand.",
      messages: [{ from: "db", to: "attacker", label: "salted, slow hashes", tone: "muted" }],
      badges: { attacker: "guessing is now too slow", app: "Argon2 / bcrypt" },
      tones: { app: "safe", db: "safe" },
    },
  ],
  terms: [
    {
      term: "Hash function",
      meaning: "A one-way function producing a fixed-size fingerprint of any input. SHA-256 always outputs 256 bits.",
    },
    {
      term: "Salt",
      meaning: "A random value stored with each password hash so that identical passwords produce different hashes.",
    },
    {
      term: "Rainbow table",
      meaning: "A precomputed table of hashes for millions of likely passwords. Salting makes these useless.",
    },
    {
      term: "Dictionary attack",
      meaning: "Guessing from a list of real, common or previously leaked passwords instead of every possible combination.",
    },
  ],
  lab: {
    id: "hash-lab",
    title: "Hash, salt and crack",
    goal: "Compute real SHA-256 hashes, watch what a salt changes, then crack a leaked hash with a word list.",
  },
  quiz: [
    {
      question: "How does a site check your password if it only stores a hash?",
      options: [
        "It decrypts the hash and compares passwords",
        "It hashes what you typed and compares the two hashes",
        "It emails the hash to you",
      ],
      answer: 1,
      why: "Hashes cannot be decrypted. The site repeats the same one-way calculation and checks that the results are equal.",
    },
    {
      question: "What does a salt prevent?",
      options: [
        "Two users with the same password having the same stored hash",
        "Users choosing weak passwords",
        "The database being stolen",
      ],
      answer: 0,
      why: "A unique salt per user makes each hash different, so one cracked hash does not reveal other users and precomputed tables do not apply.",
    },
    {
      question: "Why is bcrypt a better choice than SHA-256 for passwords?",
      options: [
        "Its output is longer",
        "It is deliberately slow, which makes mass guessing expensive",
        "It can be reversed by the site if a user forgets their password",
      ],
      answer: 1,
      why: "Password hashing functions are tuned to be slow and costly per guess. Neither function can be reversed.",
    },
  ],
  resources: [
    {
      label: "OWASP password storage cheat sheet",
      url: "https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html",
    },
  ],
  room: "Cryptography Concepts",
};
