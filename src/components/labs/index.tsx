"use client";

import type { ComponentType } from "react";
import type { LabId } from "@/content/types";
import { CertInspector } from "./cert-inspector";
import { CiaSorter } from "./cia-sorter";
import { CipherPlayground } from "./cipher-playground";
import { ContentDiscovery } from "./content-discovery";
import { HashLab } from "./hash-lab";
import { LookalikeDomains } from "./lookalike-domains";
import { PacketLayers } from "./packet-layers";
import { PasswordStrength } from "./password-strength";
import { PhishSpotter } from "./phish-spotter";
import { PortScan } from "./port-scan";
import type { LabProps } from "./shared";
import { SocTriage } from "./soc-triage";
import { SqliLab } from "./sqli-lab";
import { XssLab } from "./xss-lab";

export const LABS: Record<LabId, ComponentType<LabProps>> = {
  "content-discovery": ContentDiscovery,
  "soc-triage": SocTriage,
  "cia-sorter": CiaSorter,
  "packet-layers": PacketLayers,
  "port-scan": PortScan,
  "lookalike-domains": LookalikeDomains,
  "cipher-playground": CipherPlayground,
  "hash-lab": HashLab,
  "cert-inspector": CertInspector,
  "sqli-lab": SqliLab,
  "xss-lab": XssLab,
  "phish-spotter": PhishSpotter,
  "password-strength": PasswordStrength,
};
