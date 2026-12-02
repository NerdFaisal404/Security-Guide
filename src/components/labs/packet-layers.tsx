"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { type LabProps, Missions, Mono, Note, useCompleteWhen } from "./shared";

type LayerId = "link" | "network" | "transport" | "application";

const LAYERS: {
  id: LayerId;
  short: string;
  name: string;
  color: string;
  fields: string;
  note: string;
  job: string;
}[] = [
  {
    id: "link",
    short: "Ethernet",
    name: "Link layer: Ethernet frame header",
    color: "bg-[#d9cfe9] border-[#8a6fb8]",
    fields:
      "destination MAC  a4:5e:60:c1:2b:9f  (home router)\nsource MAC       3c:22:fb:10:7a:e4  (laptop)\ntype             IPv4",
    note: "Only good for one hop. The router will throw this header away and write a new one.",
    job: "The Ethernet header only gets the frame to the next device on the same local network.",
  },
  {
    id: "network",
    short: "IP",
    name: "Network layer: IP header",
    color: "bg-info-soft border-info",
    fields:
      "source IP        192.168.1.20\ndestination IP   203.0.113.10\nTTL              64\nprotocol         TCP",
    note: "The address on the envelope. This is what routers read, all the way across the internet.",
    job: "The IP header names the machine the packet is going to, anywhere on the internet.",
  },
  {
    id: "transport",
    short: "TCP",
    name: "Transport layer: TCP header",
    color: "bg-warn-soft border-warn",
    fields:
      "source port      51515\ndestination port 443\nsequence number  1001\nflags            PSH, ACK",
    note: "Ports say which program on each machine this belongs to. Firewall rules about ports match here.",
    job: "The TCP header names the program, by port number, that the data belongs to.",
  },
  {
    id: "application",
    short: "HTTP",
    name: "Application layer: the HTTP request",
    color: "bg-safe-soft border-safe",
    fields:
      "GET /index.html HTTP/1.1\nHost: shop.example\nUser-Agent: Mozilla/5.0",
    note: "The actual content. On a real HTTPS connection this part would be encrypted by TLS; the three headers before it would still be readable.",
    job: "The HTTP request is the content itself, meant for the program at the far end.",
  },
];

const DEVICES: { prompt: string; answer: LayerId }[] = [
  {
    prompt:
      "A switch in your home passes the frame to the router. It reads the…",
    answer: "link",
  },
  {
    prompt: "A router on the internet chooses the next hop. It reads the…",
    answer: "network",
  },
  {
    prompt:
      "The server's operating system decides which program gets the data. It reads the…",
    answer: "transport",
  },
  {
    prompt:
      "The web server program works out which page you want. It reads the…",
    answer: "application",
  },
];

export function PacketLayers({ onComplete }: LabProps) {
  const [open, setOpen] = useState<LayerId>("link");
  const [seen, setSeen] = useState<Set<LayerId>>(() => new Set(["link"]));
  const [picked, setPicked] = useState<(LayerId | null)[]>(() =>
    DEVICES.map(() => null),
  );

  const layer = LAYERS.find((item) => item.id === open) ?? LAYERS[0];
  const allSeen = seen.size === LAYERS.length;
  const matched = picked.filter(
    (choice, i) => choice === DEVICES[i].answer,
  ).length;
  const allMatched = matched === DEVICES.length;
  useCompleteWhen(allSeen && allMatched, onComplete);

  return (
    <div className="flex flex-col gap-4">
      <Missions
        items={[
          {
            label: "Open all four layers of the captured packet",
            done: allSeen,
          },
          {
            label: "Match each device to the header it reads",
            done: allMatched,
          },
        ]}
      />

      <div>
        <p className="mb-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Captured packet, first byte on the left
        </p>
        <div className="flex gap-1" role="tablist" aria-label="Packet layers">
          {LAYERS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={open === item.id}
              onClick={() => {
                setOpen(item.id);
                setSeen((previous) => new Set(previous).add(item.id));
              }}
              style={{ flexGrow: i === LAYERS.length - 1 ? 1.6 : 1 }}
              className={cn(
                "basis-0 cursor-pointer rounded-md border-[1.5px] px-1 py-3 text-center font-mono text-xs font-semibold transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                item.color,
                open === item.id
                  ? "-translate-y-0.5 shadow-[0_3px_0_rgb(26_36_51/0.25)]"
                  : "opacity-70 hover:opacity-100",
              )}
            >
              {item.short}
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-col gap-2" role="tabpanel">
          <p className="text-sm font-semibold">{layer.name}</p>
          <Mono>{layer.fields}</Mono>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {layer.note}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Who reads what?
        </p>
        {DEVICES.map((device, i) => {
          const choice = picked[i];
          const chosen = LAYERS.find((item) => item.id === choice);
          return (
            <div
              key={i}
              className="rounded-lg border border-border bg-card p-3"
            >
              <p className="text-sm leading-snug font-medium">
                {device.prompt}
              </p>
              <div
                className="mt-2 grid grid-cols-4 gap-1.5"
                role="group"
                aria-label="Choose a header"
              >
                {LAYERS.map((item) => {
                  const selected = choice === item.id;
                  const right = selected && choice === device.answer;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setPicked((previous) =>
                          previous.map((v, n) => (n === i ? item.id : v)),
                        )
                      }
                      className={cn(
                        "cursor-pointer rounded-md border px-1 py-1.5 font-mono text-xs font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                        !selected &&
                          "border-border bg-background hover:border-line-strong",
                        right && "border-safe bg-safe text-white",
                        selected &&
                          !right &&
                          "border-danger bg-danger text-white",
                      )}
                    >
                      {item.short}
                    </button>
                  );
                })}
              </div>
              <p
                className="mt-2 min-h-10 text-[13px] leading-snug text-muted-foreground"
                aria-live="polite"
              >
                {chosen && (
                  <>
                    <span
                      className={cn(
                        "font-semibold",
                        choice === device.answer ? "text-safe" : "text-danger",
                      )}
                    >
                      {choice === device.answer
                        ? "Correct. "
                        : "Not this one. "}
                    </span>
                    {chosen.job}
                  </>
                )}
              </p>
            </div>
          );
        })}
      </div>

      {allSeen && allMatched && (
        <Note tone="safe">
          Done. Switches read frames, routers read IP, the operating system
          reads TCP ports, and only the program at the end reads the request.
        </Note>
      )}
    </div>
  );
}
