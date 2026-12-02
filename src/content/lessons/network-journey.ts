import type { Lesson } from "../types";

export const networkJourney: Lesson = {
  slug: "how-data-crosses-a-network",
  title: "How data crosses a network",
  summary:
    "A web request is wrapped four times before it leaves your laptop. Each wrapper is read by a different device, and attacked in a different way.",
  minutes: 10,
  overview: [
    "Nothing you send on a network travels as one piece. Your browser's request is wrapped in a TCP segment, which is wrapped in an IP packet, which is wrapped in a frame. Each wrapper carries just enough information for one kind of device to do its job.",
    "This wrapping is called encapsulation, and the wrappers are the layers of the TCP/IP model: application, transport, network and link. A switch reads only the frame. A router reads only the IP header. The server's operating system reads the TCP header to find the right program. Only that program reads your actual request.",
    "Knowing which device reads which layer is what makes the rest of security readable. A firewall rule, a packet capture, a port scan and a spoofed address all refer to one specific layer.",
  ],
  takeaways: [
    "Application data is wrapped in TCP, then IP, then a link-layer frame.",
    "MAC addresses get a frame across one link. IP addresses get a packet across the internet. Ports pick the program on the machine.",
    "The frame is thrown away and rebuilt at every hop; the IP packet inside survives end to end.",
    "Each layer has its own attacks, so each layer needs its own defence.",
  ],
  actors: [
    {
      id: "laptop",
      name: "Your laptop",
      short: "Laptop",
      icon: "laptop",
      x: 10,
      y: 50,
      role: "Builds the request and wraps it layer by layer. Private address 192.168.1.20.",
    },
    {
      id: "router",
      name: "Home router",
      short: "Router",
      icon: "router",
      x: 36,
      y: 50,
      role: "The way out of your local network. It reads the IP header, swaps your private address for its public one, and forwards the packet.",
    },
    {
      id: "internet",
      name: "Internet routers",
      short: "Internet",
      icon: "cloud",
      x: 63,
      y: 50,
      role: "A chain of routers run by different companies. Each one looks only at the destination IP address and passes the packet one hop closer.",
    },
    {
      id: "server",
      name: "Web server",
      short: "Server",
      icon: "server",
      x: 90,
      y: 50,
      role: "The destination, 203.0.113.10. It unwraps the layers in reverse and hands the request to the program listening on port 443.",
    },
  ],
  steps: [
    {
      title: "Application: the request itself",
      body: "You open a page. The browser writes an HTTP request: a few lines of text saying what it wants. This is the only part you care about, and so far it has no idea how to get anywhere.",
      focus: ["laptop"],
      badges: { laptop: "HTTP request" },
      code: {
        label: "Application data",
        text: "GET /index.html HTTP/1.1\nHost: shop.example",
      },
    },
    {
      title: "Transport: add ports",
      body: "The operating system puts the request inside a TCP segment. The header carries two port numbers: 443, the web server program at the far end, and a random high port that marks this browser tab's conversation at yours.",
      focus: ["laptop"],
      badges: { laptop: "TCP [ HTTP ]" },
      code: {
        label: "TCP header",
        text: "source port       51515\ndestination port  443\nsequence number   1001",
      },
    },
    {
      title: "Network: add IP addresses",
      body: "The segment goes inside an IP packet. Its header names the machine to deliver to and the machine to reply to. Routers on the way will read this header and nothing deeper.",
      focus: ["laptop"],
      badges: { laptop: "IP [ TCP [ HTTP ] ]" },
      code: {
        label: "IP header",
        text: "source       192.168.1.20\ndestination  203.0.113.10\nTTL          64",
      },
    },
    {
      title: "Link: put it in a frame",
      body: "The server is not on your local network, so the laptop addresses a frame to the hardware (MAC) address of the home router and sends it over Wi-Fi. MAC addresses only matter on this one link.",
      messages: [{ from: "laptop", to: "router", label: "frame → router's MAC" }],
      badges: { laptop: "Frame [ IP [ TCP [ HTTP ] ] ]" },
    },
    {
      title: "The router re-wraps it",
      body: "The router removes the frame, reads the destination IP address and picks the next hop. It also rewrites the source address from your private one to its own public one (NAT), then builds a fresh frame for the next link.",
      messages: [{ from: "router", to: "internet", label: "same packet, new frame" }],
      badges: { router: "source → 198.51.100.7" },
    },
    {
      title: "Hop by hop across the internet",
      body: "Each router on the path does the same: strip the frame, read the IP header, lower the TTL by one, forward. None of them opens the TCP segment or your request; they do not need to.",
      messages: [{ from: "internet", to: "server", label: "TTL 64 → 52" }],
      badges: { internet: "reads IP header only" },
    },
    {
      title: "The server unwraps it",
      body: "At the destination the layers come off in reverse order. The frame is for this machine, the IP address is this machine, port 443 is the web server program. The program finally reads the HTTP request.",
      focus: ["server"],
      badges: { server: "frame → IP → port 443 → HTTP" },
    },
    {
      title: "The reply takes the same trip",
      body: "The response is wrapped the same way with source and destination swapped. Your router remembers which inside machine opened the conversation and passes the reply to your laptop.",
      messages: [
        { from: "server", to: "internet", label: "HTTP 200 OK", tone: "safe" },
        { from: "internet", to: "router", label: "to 198.51.100.7", tone: "safe" },
        { from: "router", to: "laptop", label: "to 192.168.1.20", tone: "safe" },
      ],
    },
    {
      title: "One attack per layer",
      body: "On the link, a machine can lie about its MAC address to receive your frames. At the network layer, source IP addresses can be forged. At transport, ports are scanned and flooded. At the application, the request itself carries the attack. The lessons ahead take these one at a time.",
      focus: ["laptop", "router", "internet", "server"],
      badges: {
        laptop: "link: ARP spoofing",
        router: "network: IP spoofing",
        internet: "transport: scans, floods",
        server: "application: injection",
      },
      tones: { laptop: "warn", router: "warn", internet: "warn", server: "warn" },
    },
  ],
  terms: [
    {
      term: "Encapsulation",
      meaning: "Wrapping one layer's data inside the next layer's header, like a letter inside an envelope inside a courier bag.",
    },
    {
      term: "MAC address",
      meaning: "A hardware address used to deliver frames on one local link, for example a4:5e:60:c1:2b:9f.",
    },
    {
      term: "IP address",
      meaning: "A logical address used to route packets between networks, for example 203.0.113.10.",
    },
    {
      term: "Port",
      meaning: "A number from 0 to 65535 that says which program on a machine should receive the data. 443 is HTTPS, 22 is SSH.",
    },
    {
      term: "NAT",
      meaning: "Network address translation: a router swapping private addresses for its public one so many devices can share it.",
    },
  ],
  lab: {
    id: "packet-layers",
    title: "Open the packet",
    goal: "Click through the four wrappers of a captured packet, then say which device reads which header.",
  },
  quiz: [
    {
      question: "A router in the middle of the internet forwards your packet. Which header does it read to decide where to send it?",
      options: ["The Ethernet frame header", "The IP header", "The TCP header", "The HTTP request"],
      answer: 1,
      why: "Routers work at the network layer. They forward on the destination IP address and do not need anything deeper.",
    },
    {
      question: "What stays the same from your home router all the way to the server?",
      options: [
        "The frame and its MAC addresses",
        "The IP packet's destination address",
        "Nothing; everything is rebuilt at each hop",
      ],
      answer: 1,
      why: "Frames are rebuilt for every link, but the IP packet inside, including its destination address, travels end to end.",
    },
    {
      question: "A firewall rule says “block inbound TCP 3389”. Which layer's header is it matching on?",
      options: ["Link", "Network", "Transport", "Application"],
      answer: 2,
      why: "3389 is a port number, and ports live in the TCP (transport) header.",
    },
  ],
  resources: [
    {
      label: "MDN: how does the Internet work?",
      url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/How_does_the_Internet_work",
    },
  ],
  room: "Packets & Frames",
};
