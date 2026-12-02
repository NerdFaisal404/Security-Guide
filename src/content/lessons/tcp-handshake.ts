import type { Lesson } from "../types";

export const tcpHandshake: Lesson = {
  slug: "tcp-handshake",
  title: "The TCP handshake",
  summary:
    "Three packets open every reliable connection. The way a machine answers the first one tells a scanner which doors are open.",
  minutes: 9,
  overview: [
    "Before a browser can send a single byte of a web page request, the two machines agree to talk. They do it with three small packets: SYN, SYN-ACK, ACK. This three-way handshake sets up TCP, the protocol that makes sure data arrives complete and in order.",
    "Each side picks a starting sequence number and the other side acknowledges it. From then on every byte is numbered, so lost packets can be detected and sent again.",
    "The handshake matters for security because of what happens when it goes wrong. A port with a program listening answers SYN one way; a port with nothing behind it answers another way; a firewall may not answer at all. Reading those answers is exactly what a port scanner does, and sending thousands of first packets without ever finishing is one of the oldest denial-of-service attacks.",
  ],
  takeaways: [
    "SYN, SYN-ACK, ACK: client asks, server agrees, client confirms.",
    "SYN-ACK back means the port is open. RST means closed. Silence usually means a firewall dropped it.",
    "A port scan is just many first packets and a note of each answer.",
    "A SYN flood fills the server's table of half-open connections; SYN cookies are the standard defence.",
  ],
  actors: [
    {
      id: "client",
      name: "Client",
      icon: "laptop",
      x: 14,
      y: 36,
      role: "The machine that starts the connection, such as your browser's computer. It sends the first SYN.",
    },
    {
      id: "server",
      name: "Server",
      icon: "server",
      x: 86,
      y: 36,
      role: "A machine with programs listening on some ports (here 443) and nothing on others.",
    },
    {
      id: "scanner",
      name: "Scanner",
      icon: "attacker",
      x: 50,
      y: 84,
      role: "Someone mapping the server from outside. It sends SYNs to many ports and records the answers.",
      hostile: true,
    },
  ],
  steps: [
    {
      title: "Before: one side listens",
      body: "A web server program has asked the operating system for port 443 and is waiting. The client has nothing open yet. No packets have been sent.",
      focus: ["client", "server"],
      badges: { client: "CLOSED", server: "LISTEN :443" },
    },
    {
      title: "1. SYN: “can we talk?”",
      body: "The client sends a packet with the SYN flag set and a random starting sequence number. SYN is short for synchronise: it asks the server to start counting from this number.",
      messages: [{ from: "client", to: "server", label: "SYN  seq=1000" }],
      badges: { client: "SYN-SENT", server: "LISTEN :443" },
    },
    {
      title: "2. SYN-ACK: “yes, and here is mine”",
      body: "The server answers with both flags set. ACK 1001 confirms it received the client's number; its own SYN carries a starting number for the other direction. The server now holds a half-open connection in memory.",
      messages: [{ from: "server", to: "client", label: "SYN-ACK  seq=5000 ack=1001" }],
      badges: { client: "SYN-SENT", server: "SYN-RECEIVED" },
    },
    {
      title: "3. ACK: “got it”",
      body: "The client acknowledges the server's number. Both sides now know the other can send and receive, and the connection is established. This took three packets and carried no data.",
      messages: [{ from: "client", to: "server", label: "ACK  ack=5001" }],
      badges: { client: "ESTABLISHED", server: "ESTABLISHED" },
      tones: { client: "safe", server: "safe" },
    },
    {
      title: "Data flows, every byte counted",
      body: "Now the real request goes out. Each segment carries a sequence number and each is acknowledged. If an acknowledgement never comes, the sender sends that segment again.",
      messages: [
        { from: "client", to: "server", label: "data  seq=1001 (120 bytes)" },
        { from: "server", to: "client", label: "ACK  ack=1121" },
      ],
      badges: { client: "ESTABLISHED", server: "ESTABLISHED" },
    },
    {
      title: "A closed port answers differently",
      body: "The client tries port 23, where nothing is listening. The server's operating system replies at once with RST, reset: there is no program here. Fast, and clear.",
      messages: [
        { from: "client", to: "server", label: "SYN → port 23" },
        { from: "server", to: "client", label: "RST", tone: "warn" },
      ],
      badges: { server: "nothing on :23" },
    },
    {
      title: "A scanner reads the answers",
      body: "A port scanner sends a SYN to each port it is curious about and writes down what comes back. SYN-ACK: open. RST: closed. Nothing at all: a firewall is dropping packets. In seconds it has a map of every service the server offers.",
      messages: [
        { from: "scanner", to: "server", label: "SYN → 22, 23, 80, 443…", tone: "danger" },
        { from: "server", to: "scanner", label: "SYN-ACK, RST, SYN-ACK…", tone: "warn" },
      ],
      badges: { scanner: "443 open · 23 closed" },
    },
    {
      title: "A flood never finishes the handshake",
      body: "In a SYN flood the attacker sends a stream of SYNs, often with forged source addresses, and never sends the final ACK. Each one leaves a half-open entry on the server until the table is full and real clients are refused. Servers defend with SYN cookies, which avoid storing anything until the handshake completes.",
      messages: [
        { from: "scanner", to: "server", label: "SYN, SYN, SYN, SYN…", tone: "danger" },
        { from: "client", to: "server", label: "SYN", blocked: true },
      ],
      badges: { server: "half-open table full" },
      tones: { server: "danger" },
    },
  ],
  terms: [
    {
      term: "Flag",
      meaning: "A one-bit switch in the TCP header. SYN starts a connection, ACK confirms, FIN ends politely, RST ends abruptly.",
    },
    {
      term: "Sequence number",
      meaning: "A counter for the bytes sent in one direction, so the receiver can put them in order and notice gaps.",
    },
    {
      term: "Half-open connection",
      meaning: "A connection where the server has replied SYN-ACK but has not yet received the final ACK.",
    },
    {
      term: "Filtered port",
      meaning: "A port whose packets are dropped by a firewall, so a scanner gets no answer and cannot tell if anything is listening.",
    },
  ],
  lab: {
    id: "port-scan",
    title: "Read a port scan",
    goal: "Probe six ports on a practice server and work out from each reply whether the port is open, closed or filtered.",
  },
  quiz: [
    {
      question: "In what order are the handshake packets sent?",
      options: ["SYN, SYN-ACK, ACK", "SYN, ACK, SYN-ACK", "ACK, SYN, SYN-ACK"],
      answer: 0,
      why: "The client sends SYN, the server replies SYN-ACK, and the client confirms with ACK.",
    },
    {
      question: "You send a SYN to port 8080 and get an immediate RST. What does that tell you?",
      options: [
        "A program is listening on 8080",
        "The host is up, but nothing is listening on 8080",
        "A firewall dropped the packet",
      ],
      answer: 1,
      why: "RST comes from the host's own operating system when no program holds the port. A dropped packet would produce no reply at all.",
    },
    {
      question: "Why does a SYN flood work?",
      options: [
        "It guesses the server's password",
        "It decrypts the server's traffic",
        "It fills the server's memory of half-open connections so new ones are refused",
      ],
      answer: 2,
      why: "Each unanswered SYN-ACK holds a slot. Fill them all and legitimate clients cannot connect: an availability attack.",
    },
  ],
  resources: [
    {
      label: "Nmap book: port scanning basics",
      url: "https://nmap.org/book/man-port-scanning-basics.html",
    },
  ],
  room: "Packets & Frames",
};
