import type { Lesson } from "../types";

export const sqlInjection: Lesson = {
  slug: "sql-injection",
  title: "SQL injection",
  summary:
    "When a site glues your input into a database command, your input can become part of the command. One quote mark is enough to start.",
  minutes: 11,
  overview: [
    "Most web applications keep their data in a database and talk to it in SQL, a language of commands such as SELECT and UPDATE. When you log in or search, the application builds a SQL query that includes what you typed and sends it to the database.",
    "SQL injection happens when the application builds that query by joining pieces of text together. The database cannot tell which parts the programmer wrote and which parts came from the user. If the user's text contains SQL syntax, the database runs it as SQL.",
    "It is one of the oldest web vulnerabilities and still one of the most damaging: a single injectable field can expose every table the application can reach. The fix is equally old and simple. Send the query and the user's values separately, so data can never be read as code.",
  ],
  takeaways: [
    "Injection happens when user input is concatenated into a query string.",
    "A quote mark ends the string the programmer intended; whatever follows is run as SQL.",
    "Parameterized queries (prepared statements) keep code and data separate and stop the attack completely.",
    "Add depth: a database account with only the rights the app needs, and error messages that reveal nothing.",
  ],
  actors: [
    {
      id: "browser",
      name: "Browser",
      icon: "browser",
      x: 10,
      y: 50,
      role: "Where input is typed. The application has no control over what arrives from here.",
    },
    {
      id: "app",
      name: "Web application",
      short: "Web app",
      icon: "app",
      x: 48,
      y: 50,
      role: "Receives the form, builds a SQL query and decides what to show based on the result. The vulnerability lives here.",
    },
    {
      id: "db",
      name: "Database",
      icon: "database",
      x: 88,
      y: 50,
      role: "Runs whatever query it is given, with whatever rights the application's account has. It does not know where the text came from.",
    },
  ],
  steps: [
    {
      title: "A normal login",
      body: "Maya submits her username and password. The browser sends both as form fields. So far everything is just data.",
      messages: [{ from: "browser", to: "app", label: "user=maya  pass=sunshine42" }],
    },
    {
      title: "The app glues a query together",
      body: "The application drops the two values into a SQL sentence between quote marks and sends the finished text to the database. The quotes are the only thing separating Maya's input from the command.",
      messages: [{ from: "app", to: "db", label: "SELECT … WHERE username='maya' …" }],
      code: {
        label: "Query built by joining strings",
        text: "SELECT * FROM users\nWHERE username = 'maya'\n  AND password = 'sunshine42'",
      },
    },
    {
      title: "One row back: logged in",
      body: "The database finds one row that matches both conditions and returns it. The application sees a row and treats the login as successful.",
      messages: [
        { from: "db", to: "app", label: "1 row: maya", tone: "safe" },
        { from: "app", to: "browser", label: "Welcome, Maya", tone: "safe" },
      ],
    },
    {
      title: "The attacker types a quote",
      body: "Someone else types admin'-- as the username and anything as the password. The single quote is not a mistake. It is there to close the string the programmer opened.",
      messages: [{ from: "browser", to: "app", label: "user=admin'--  pass=x", tone: "danger" }],
      badges: { browser: "attacker at the keyboard" },
      tones: { browser: "danger" },
    },
    {
      title: "The input becomes part of the command",
      body: "Glued into the query, the quote ends the username early and the two dashes start a comment, so the database ignores the rest of the line. The password check has been deleted from the query.",
      messages: [{ from: "app", to: "db", label: "… username='admin'--' AND …", tone: "danger" }],
      tones: { browser: "danger" },
      code: {
        label: "What the database receives",
        text: "SELECT * FROM users\nWHERE username = 'admin'--' AND password = 'x'\n\n-- everything after the dashes is a comment",
      },
    },
    {
      title: "Logged in as admin, no password",
      body: "The database runs what it was given: find the user named admin. It returns that row, and the application signs the attacker in as the administrator.",
      messages: [
        { from: "db", to: "app", label: "1 row: admin", tone: "danger" },
        { from: "app", to: "browser", label: "Welcome, admin", tone: "danger" },
      ],
      tones: { browser: "danger", app: "danger" },
    },
    {
      title: "It gets worse than a login",
      body: "The same flaw in a search box lets an attacker bolt a second query onto the first with UNION and read other tables: every user, every password hash, every stored card. The limit is whatever the application's database account is allowed to do.",
      messages: [
        { from: "browser", to: "app", label: "q=' UNION SELECT … FROM cards--", tone: "danger" },
        { from: "db", to: "app", label: "48,112 rows", tone: "danger" },
      ],
      tones: { browser: "danger", db: "danger" },
    },
    {
      title: "The fix: parameterized queries",
      body: "The application sends the query with placeholders first, and the values separately. The database already knows the shape of the command before any user data arrives, so the quote is just a character in a very strange username. No row matches.",
      messages: [
        { from: "app", to: "db", label: "query with ?  +  values", tone: "safe" },
        { from: "db", to: "app", label: "0 rows", tone: "safe" },
        { from: "app", to: "browser", label: "Login failed", tone: "safe" },
      ],
      tones: { app: "safe" },
      code: {
        label: "Code and data sent separately",
        text: "SELECT * FROM users\nWHERE username = ? AND password_hash = ?\n\nvalues: [ \"admin'--\", \"…\" ]",
      },
    },
  ],
  terms: [
    {
      term: "SQL",
      meaning: "Structured Query Language: the language used to read and change data in relational databases.",
    },
    {
      term: "Concatenation",
      meaning: "Joining strings end to end. Building a query this way is what makes injection possible.",
    },
    {
      term: "Parameterized query",
      meaning: "A query whose values are supplied separately from its text, so they are always treated as data. Also called a prepared statement.",
    },
    {
      term: "Least privilege",
      meaning: "Giving an account only the rights it needs. A shop's web app should not be able to drop tables.",
    },
  ],
  lab: {
    id: "sqli-lab",
    title: "Bypass a login, then fix it",
    goal: "Get into the admin account of a practice login form without the password, then switch on the fix and try again.",
  },
  quiz: [
    {
      question: "What is the root cause of SQL injection?",
      options: [
        "Passwords that are too short",
        "User input being joined into the text of a query",
        "The database being reachable from the internet",
      ],
      answer: 1,
      why: "When input is concatenated into the query, the database cannot separate the programmer's SQL from the user's text.",
    },
    {
      question: "In the input admin'-- what do the two dashes do?",
      options: [
        "Encrypt the rest of the query",
        "Start a SQL comment, so the rest of the line is ignored",
        "Subtract one from the user id",
      ],
      answer: 1,
      why: "Two dashes begin a comment in SQL. The password condition after them is never evaluated.",
    },
    {
      question: "Which defence removes the vulnerability rather than making it harder to exploit?",
      options: [
        "Blocking requests that contain the word SELECT",
        "Hiding database error messages",
        "Using parameterized queries everywhere",
      ],
      answer: 2,
      why: "Filters and quiet errors raise the effort. Parameterized queries mean input is never parsed as SQL at all.",
    },
  ],
  resources: [
    {
      label: "PortSwigger Web Security Academy: SQL injection (free labs)",
      url: "https://portswigger.net/web-security/sql-injection",
    },
    {
      label: "OWASP SQL injection prevention cheat sheet",
      url: "https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html",
    },
  ],
  room: "Become a Hacker",
};
