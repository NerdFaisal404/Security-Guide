export type Tone = "info" | "safe" | "danger" | "warn" | "muted";

export type IconName =
  | "user"
  | "laptop"
  | "browser"
  | "server"
  | "database"
  | "router"
  | "cloud"
  | "attacker"
  | "certificate"
  | "mail"
  | "phone"
  | "globe"
  | "app"
  | "fake-site"
  | "list"
  | "building"
  | "shield"
  | "firewall"
  | "cpu"
  | "memory"
  | "disk"
  | "desktop"
  | "tablet"
  | "keyboard"
  | "printer"
  | "usb"
  | "folder"
  | "file"
  | "terminal"
  | "key"
  | "lock"
  | "fingerprint"
  | "wifi"
  | "switch"
  | "cable"
  | "code"
  | "table"
  | "binary"
  | "bug"
  | "vm"
  | "containers"
  | "layers"
  | "search"
  | "settings"
  | "eye"
  | "team"
  | "analyst"
  | "briefcase"
  | "graduate";

export type LabId =
  | "content-discovery"
  | "soc-triage"
  | "cia-sorter"
  | "packet-layers"
  | "port-scan"
  | "lookalike-domains"
  | "cipher-playground"
  | "hash-lab"
  | "cert-inspector"
  | "sqli-lab"
  | "xss-lab"
  | "phish-spotter"
  | "password-strength";

/** A box on the stage. x and y are percentages of the stage, 0 to 100. */
export interface Actor {
  id: string;
  name: string;
  /** Shorter name used when the stage is narrow. */
  short?: string;
  icon: IconName;
  x: number;
  y: number;
  /** One or two sentences shown under Key parts. */
  role: string;
  hostile?: boolean;
}

export interface Message {
  from: string;
  to: string;
  label: string;
  tone?: Tone;
  /** Draw a padlock in the label: the payload is encrypted. */
  lock?: boolean;
  /** The message never arrives. */
  blocked?: boolean;
  /** A copy or side channel, not the main flow. */
  dashed?: boolean;
}

export interface Step {
  title: string;
  body: string;
  messages?: Message[];
  /** Actor ids to spotlight when the step sends no messages. */
  focus?: string[];
  /** Short status text under an actor, keyed by actor id. */
  badges?: Record<string, string>;
  /** Tint an actor for this step, keyed by actor id. */
  tones?: Record<string, Tone>;
  code?: { label: string; text: string };
}

export interface Term {
  term: string;
  meaning: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
  why: string;
}

export interface Resource {
  label: string;
  url: string;
}

export interface Lesson {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  overview: string[];
  takeaways: string[];
  actors: Actor[];
  steps: Step[];
  terms: Term[];
  lab: { id: LabId; title: string; goal: string };
  quiz: QuizQuestion[];
  resources: Resource[];
  /** Name of the TryHackMe room that covers the same topic, for extra practice. */
  room?: string;
}

export interface Chapter {
  id: string;
  title: string;
  blurb: string;
  lessons: Lesson[];
}
