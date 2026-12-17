/**
 * DEMO DATA ONLY.
 * Everything in this file is simulated sample data for the interface foundation.
 * Nothing here comes from a real system. IP addresses use ranges reserved for
 * documentation (RFC 5737) or private networks, and ASNs use the documentation range.
 * Values are generated from a fixed seed so every render shows the same data.
 */

export type Severity = "critical" | "high" | "medium" | "low" | "info";

export const SEVERITIES: readonly Severity[] = ["critical", "high", "medium", "low", "info"];

export const SEVERITY_LABEL: Record<Severity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
  info: "Informational",
};

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261216);

function pick<T>(items: readonly T[]): T {
  const item = items[Math.floor(rand() * items.length)];
  if (item === undefined) throw new Error("pick() needs a non-empty list");
  return item;
}

function int(min: number, max: number) {
  return min + Math.floor(rand() * (max - min + 1));
}

/** Fixed reference time for the demo data set. */
export const DEMO_NOW = Date.UTC(2026, 11, 16, 17, 40, 0);

export function formatTimestamp(ms: number) {
  return `${new Date(ms).toISOString().slice(0, 19).replace("T", " ")} UTC`;
}

export function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}

const IP_PREFIXES = ["192.0.2", "198.51.100", "203.0.113", "10.20.4", "10.31.7", "172.16.12"];

function demoIp() {
  return `${pick(IP_PREFIXES)}.${int(2, 254)}`;
}

/* ---------------------------------- Events --------------------------------- */

export const EVENT_STATUSES = [
  "New",
  "Investigating",
  "Escalated",
  "Resolved",
  "False Positive",
] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

export const EVENT_TYPES = [
  "Successful Login",
  "Failed Login",
  "Multiple Failed Logins",
  "Unusual Access",
  "Suspicious Authentication",
  "Privilege Change",
  "Unknown Device Login",
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export type SecurityEvent = {
  id: string;
  timestamp: number;
  sourceIp: string;
  /** Event category. */
  type: EventType;
  severity: Severity;
  status: EventStatus;
  account: string;
  target: string;
  /** Why the (fictional) detection fired. */
  explanation: string;
  /** Suggested defensive response. */
  recommendation: string;
  /** True for events added by the on-page simulation, false for the fixed sample set. */
  simulated: boolean;
};

type EventTemplate = Pick<SecurityEvent, "type" | "severity" | "explanation" | "recommendation">;

const EVENT_TEMPLATES: readonly EventTemplate[] = [
  {
    type: "Successful Login",
    severity: "info",
    explanation:
      "Sign-in succeeded with a valid password and a completed second factor, from a device and network already associated with this account.",
    recommendation: "No action needed. The event is kept for the audit trail.",
  },
  {
    type: "Successful Login",
    severity: "info",
    explanation:
      "Single sign-on session started during normal working hours from the corporate network. Nothing differs from this account's usual pattern.",
    recommendation: "No action needed. The event is kept for the audit trail.",
  },
  {
    type: "Successful Login",
    severity: "low",
    explanation:
      "Sign-in succeeded from a known device, but several hours outside this account's usual working window.",
    recommendation:
      "No immediate action. If the pattern repeats, confirm the working hours with the account owner.",
  },
  {
    type: "Failed Login",
    severity: "low",
    explanation:
      "One sign-in attempt was rejected for a wrong password. A single failure is most often a typing mistake.",
    recommendation: "No action needed unless more failures follow from the same source address.",
  },
  {
    type: "Failed Login",
    severity: "info",
    explanation:
      "Sign-in was rejected because the password had expired. The account owner was sent to the password renewal page.",
    recommendation: "No action needed. Check that the password renewal was completed.",
  },
  {
    type: "Multiple Failed Logins",
    severity: "medium",
    explanation:
      "Six sign-in attempts for one account were rejected within ten minutes, then the attempts stopped. This is above the account's normal failure rate.",
    recommendation:
      "Contact the account owner to confirm the attempts were theirs, and keep watching the source address.",
  },
  {
    type: "Multiple Failed Logins",
    severity: "high",
    explanation:
      "Fourteen sign-in attempts for one account were rejected within five minutes from the same address, which is consistent with password guessing.",
    recommendation:
      "Block the source address temporarily, lock the account and require a password reset before it is reopened.",
  },
  {
    type: "Multiple Failed Logins",
    severity: "critical",
    explanation:
      "A run of rejected attempts across many accounts was followed by a successful sign-in from the same address, a pattern typical of password spraying.",
    recommendation:
      "Treat the account as compromised: end its sessions, reset its credentials and review everything it did after the sign-in.",
  },
  {
    type: "Unusual Access",
    severity: "medium",
    explanation:
      "The account opened a file share it has not used in the last 90 days, outside its team's usual resources.",
    recommendation:
      "Confirm the business reason with the account owner and review whether the access right is still needed.",
  },
  {
    type: "Unusual Access",
    severity: "high",
    explanation:
      "The account read far more records in one hour than its daily baseline, from a system it rarely uses.",
    recommendation:
      "Suspend the session, check what was read or exported, and confirm the activity with the account owner's manager.",
  },
  {
    type: "Suspicious Authentication",
    severity: "medium",
    explanation:
      "Sign-in used an older mail protocol that skips the second factor, which this account has not used before.",
    recommendation:
      "Disable legacy sign-in for the account and ask the owner to sign in again with the second factor.",
  },
  {
    type: "Suspicious Authentication",
    severity: "high",
    explanation:
      "The same account signed in from two regions too far apart to travel between in the time separating the two sign-ins.",
    recommendation:
      "End both sessions, require a password reset and a fresh second-factor enrolment, then confirm travel with the owner.",
  },
  {
    type: "Suspicious Authentication",
    severity: "critical",
    explanation:
      "Many second-factor prompts were denied in a row and then one was approved, a pattern typical of prompt fatigue attacks.",
    recommendation:
      "End the session at once, reset the credentials and move the account to a phishing-resistant second factor.",
  },
  {
    type: "Privilege Change",
    severity: "medium",
    explanation:
      "The account's role was raised through an approved access request. The change is recorded because it widens what the account can reach.",
    recommendation: "Check that the request has an owner and an expiry date for the added rights.",
  },
  {
    type: "Privilege Change",
    severity: "high",
    explanation:
      "A service account was granted interactive sign-in rights, which service accounts do not normally need.",
    recommendation:
      "Remove the added rights unless a documented change request covers them, and rotate the service account's secret.",
  },
  {
    type: "Privilege Change",
    severity: "critical",
    explanation:
      "The account was added to an administrator group outside the approved change window, by an account that does not normally manage access.",
    recommendation:
      "Remove the membership, end sessions for both accounts and review all changes made since the group was modified.",
  },
  {
    type: "Unknown Device Login",
    severity: "low",
    explanation:
      "Sign-in succeeded from a device seen for the first time, on the corporate network and with a completed second factor.",
    recommendation: "Ask the account owner to register the device so later sign-ins are recognised.",
  },
  {
    type: "Unknown Device Login",
    severity: "medium",
    explanation:
      "Sign-in succeeded from a device that is not registered to this account, from a home broadband address.",
    recommendation:
      "Confirm the device with the account owner. If it is not theirs, end the session and reset the password.",
  },
  {
    type: "Unknown Device Login",
    severity: "high",
    explanation:
      "Sign-in succeeded from an unregistered device on a network never seen for this account, minutes after a password change.",
    recommendation:
      "End the session, reverse the password change and verify the account owner's identity before restoring access.",
  },
];

const ACCOUNTS = [
  "j.morales@corp.example",
  "a.nakamura@corp.example",
  "p.oyelaran@corp.example",
  "k.lindqvist@corp.example",
  "t.haddad@corp.example",
  "r.castillo@corp.example",
  "svc-backup@corp.example",
  "admin-ops@corp.example",
];

const TARGETS = [
  "sso.corp.example",
  "vpn-gw-02",
  "mail.corp.example",
  "hr-portal",
  "admin-console",
  "db-prod-03",
  "fileshare-01",
];

/** Separate generator for event details, so the main sequence (and every other data set) stays unchanged. */
const detailRand = mulberry32(48213);

function pickWith<T>(items: readonly T[], random: () => number): T {
  const item = items[Math.min(items.length - 1, Math.floor(random() * items.length))];
  if (item === undefined) throw new Error("pickWith() needs a non-empty list");
  return item;
}

function eventId(sequence: number) {
  return `EVT-${String(sequence).padStart(6, "0")}`;
}

/** Number of the newest event in the fixed sample set. */
export const LAST_EVENT_SEQUENCE = 48213;

let eventCursor = DEMO_NOW;
export const securityEvents: SecurityEvent[] = Array.from({ length: 72 }, (_, i) => {
  const template = pick(EVENT_TEMPLATES);
  eventCursor -= int(40, 560) * 1000;
  return {
    id: eventId(LAST_EVENT_SEQUENCE - i),
    timestamp: eventCursor,
    sourceIp: demoIp(),
    ...template,
    status: pick(EVENT_STATUSES),
    account: pickWith(ACCOUNTS, detailRand),
    target: pickWith(TARGETS, detailRand),
    simulated: false,
  };
});

/**
 * Builds one fictional event for the Live Monitoring simulation. It follows the event
 * numbered `sequence` and is stamped a short time after `after`, so the simulated
 * clock continues from the sample set. Only call it in the browser, after a user action.
 */
export function createSimulatedEvent(
  previous: { sequence: number; after: number },
  random: () => number = Math.random,
): SecurityEvent {
  const template = pickWith(EVENT_TEMPLATES, random);
  const octet = 2 + Math.floor(random() * 253);
  return {
    id: eventId(previous.sequence + 1),
    timestamp: previous.after + (5 + Math.floor(random() * 85)) * 1000,
    sourceIp: `${pickWith(IP_PREFIXES, random)}.${octet}`,
    ...template,
    status: "New",
    account: pickWith(ACCOUNTS, random),
    target: pickWith(TARGETS, random),
    simulated: true,
  };
}

/* --------------------------------- Timeline -------------------------------- */

export type TimelinePoint = { hour: string } & Record<Severity, number>;

export const eventsTimeline: TimelinePoint[] = Array.from({ length: 24 }, (_, h) => {
  const wave = 620 + Math.round(260 * Math.sin(((h - 7) / 24) * Math.PI * 2));
  const total = wave + int(-70, 90) + (h === 14 ? 310 : 0);
  return {
    hour: `${String(h).padStart(2, "0")}:00`,
    critical: Math.round(total * 0.018) + (h === 14 ? 9 : 0),
    high: Math.round(total * 0.07),
    medium: Math.round(total * 0.17),
    low: Math.round(total * 0.28),
    info: Math.round(total * 0.46),
  };
});

export const severityDistribution = SEVERITIES.map((severity) => ({
  severity,
  label: SEVERITY_LABEL[severity],
  value: eventsTimeline.reduce((sum, point) => sum + point[severity], 0),
}));

export const totalEvents24h = severityDistribution.reduce((sum, s) => sum + s.value, 0);

const OPEN_STATUSES: readonly EventStatus[] = ["New", "Investigating", "Escalated"];

export const activeThreatCount = securityEvents.filter(
  (e) => (e.severity === "critical" || e.severity === "high") && OPEN_STATUSES.includes(e.status),
).length;

export const criticalAlertCount = securityEvents.filter(
  (e) => e.severity === "critical" && OPEN_STATUSES.includes(e.status),
).length;

export const monitoredIpCount = 1284;

/* --------------------------------- Incidents ------------------------------- */

export const INCIDENT_STATUSES = ["Open", "Investigating", "Contained", "Resolved"] as const;
export type IncidentStatus = (typeof INCIDENT_STATUSES)[number];

export type Incident = {
  id: string;
  title: string;
  severity: Severity;
  status: IncidentStatus;
  assignee: string;
  opened: number;
  relatedEvents: number;
};

const H = 3600 * 1000;

export const incidents: Incident[] = [
  { id: "INC-2047", title: "Credential stuffing against VPN gateway", severity: "critical", status: "Investigating", assignee: "M. Okafor", opened: DEMO_NOW - 1.2 * H, relatedEvents: 148 },
  { id: "INC-2046", title: "Ransomware signature on finance workstation", severity: "critical", status: "Contained", assignee: "L. Brandt", opened: DEMO_NOW - 3.5 * H, relatedEvents: 37 },
  { id: "INC-2045", title: "Unusual outbound traffic from build server", severity: "high", status: "Open", assignee: "Unassigned", opened: DEMO_NOW - 5 * H, relatedEvents: 62 },
  { id: "INC-2044", title: "Phishing campaign targeting HR mailboxes", severity: "high", status: "Investigating", assignee: "S. Tanaka", opened: DEMO_NOW - 9 * H, relatedEvents: 21 },
  { id: "INC-2043", title: "Privileged account created outside change window", severity: "medium", status: "Open", assignee: "M. Okafor", opened: DEMO_NOW - 14 * H, relatedEvents: 4 },
  { id: "INC-2042", title: "Repeated port scans from external range", severity: "medium", status: "Resolved", assignee: "R. Castillo", opened: DEMO_NOW - 22 * H, relatedEvents: 310 },
  { id: "INC-2041", title: "Expired TLS certificate on internal API", severity: "low", status: "Resolved", assignee: "L. Brandt", opened: DEMO_NOW - 31 * H, relatedEvents: 9 },
  { id: "INC-2040", title: "Endpoint agents offline in branch office", severity: "low", status: "Contained", assignee: "S. Tanaka", opened: DEMO_NOW - 40 * H, relatedEvents: 16 },
  { id: "INC-2039", title: "SQL injection probes on customer portal", severity: "high", status: "Resolved", assignee: "R. Castillo", opened: DEMO_NOW - 52 * H, relatedEvents: 88 },
  { id: "INC-2038", title: "Policy change notification backlog", severity: "info", status: "Resolved", assignee: "Unassigned", opened: DEMO_NOW - 70 * H, relatedEvents: 12 },
];

/* ------------------------------ System status ------------------------------ */

export type SystemStatus = {
  name: string;
  status: "Operational" | "Degraded" | "Offline";
  detail: string;
};

export const systemStatus: SystemStatus[] = [
  { name: "Log Ingestion Pipeline", status: "Operational", detail: "4,210 events/min" },
  { name: "Correlation Engine", status: "Operational", detail: "Queue depth 12" },
  { name: "Endpoint Agents", status: "Degraded", detail: "962 of 980 reporting" },
  { name: "Network Sensors", status: "Operational", detail: "14 of 14 online" },
  { name: "Threat Intel Feeds", status: "Operational", detail: "Synced 6 min ago" },
  { name: "Archive Storage", status: "Offline", detail: "Maintenance window" },
];

/* ----------------------------- Detection rules ----------------------------- */

export const RULE_STATUSES = ["Enabled", "Tuning", "Disabled"] as const;
export type RuleStatus = (typeof RULE_STATUSES)[number];

export type DetectionRule = {
  id: string;
  name: string;
  tactic: string;
  severity: Severity;
  hits24h: number;
  status: RuleStatus;
};

export const detectionRules: DetectionRule[] = [
  { id: "DR-101", name: "Multiple failed logins followed by success", tactic: "Credential Access", severity: "high", hits24h: 42, status: "Enabled" },
  { id: "DR-102", name: "Known malware hash executed", tactic: "Execution", severity: "critical", hits24h: 3, status: "Enabled" },
  { id: "DR-103", name: "Encoded PowerShell command line", tactic: "Execution", severity: "high", hits24h: 17, status: "Enabled" },
  { id: "DR-104", name: "Horizontal port sweep", tactic: "Discovery", severity: "medium", hits24h: 128, status: "Enabled" },
  { id: "DR-105", name: "Large upload to unclassified host", tactic: "Exfiltration", severity: "critical", hits24h: 2, status: "Enabled" },
  { id: "DR-106", name: "Token added to privileged group", tactic: "Privilege Escalation", severity: "critical", hits24h: 1, status: "Tuning" },
  { id: "DR-107", name: "Long DNS TXT query burst", tactic: "Command and Control", severity: "high", hits24h: 9, status: "Enabled" },
  { id: "DR-108", name: "Login from two regions within one hour", tactic: "Initial Access", severity: "medium", hits24h: 26, status: "Enabled" },
  { id: "DR-109", name: "Security log cleared", tactic: "Defense Evasion", severity: "critical", hits24h: 1, status: "Enabled" },
  { id: "DR-110", name: "New scheduled task on server", tactic: "Persistence", severity: "medium", hits24h: 14, status: "Tuning" },
  { id: "DR-111", name: "Self-signed certificate presented", tactic: "Command and Control", severity: "low", hits24h: 57, status: "Enabled" },
  { id: "DR-112", name: "Firewall rule modified", tactic: "Defense Evasion", severity: "info", hits24h: 8, status: "Disabled" },
  { id: "DR-113", name: "Repeated MFA push denials", tactic: "Credential Access", severity: "low", hits24h: 33, status: "Enabled" },
  { id: "DR-114", name: "Remote service created over SMB", tactic: "Lateral Movement", severity: "high", hits24h: 5, status: "Enabled" },
];

export const threatCategories = [
  { category: "Credential Access", count: 75 },
  { category: "Discovery", count: 128 },
  { category: "Execution", count: 20 },
  { category: "Command & Control", count: 66 },
  { category: "Initial Access", count: 26 },
  { category: "Persistence", count: 14 },
  { category: "Lateral Movement", count: 5 },
  { category: "Exfiltration", count: 2 },
];

/* --------------------------------- Anomalies ------------------------------- */

export type Anomaly = {
  id: string;
  entity: string;
  metric: string;
  baseline: string;
  observed: string;
  score: number;
  severity: Severity;
  detected: number;
};

export const anomalies: Anomaly[] = [
  { id: "ANM-318", entity: "svc-backup@corp.example", metric: "Outbound data volume", baseline: "1.2 GB / hr", observed: "19.4 GB / hr", score: 96, severity: "critical", detected: DEMO_NOW - 0.6 * H },
  { id: "ANM-317", entity: "vpn-gw-02", metric: "Failed authentications", baseline: "35 / hr", observed: "1,480 / hr", score: 91, severity: "critical", detected: DEMO_NOW - 1.3 * H },
  { id: "ANM-316", entity: "j.morales@corp.example", metric: "Login hour", baseline: "08:00–18:00", observed: "03:12", score: 78, severity: "high", detected: DEMO_NOW - 2.4 * H },
  { id: "ANM-315", entity: "build-srv-07", metric: "New external destinations", baseline: "2 / day", observed: "41 / day", score: 74, severity: "high", detected: DEMO_NOW - 4.8 * H },
  { id: "ANM-314", entity: "db-prod-03", metric: "Query volume", baseline: "12k / hr", observed: "31k / hr", score: 58, severity: "medium", detected: DEMO_NOW - 6.1 * H },
  { id: "ANM-313", entity: "hr-share-01", metric: "Files accessed per user", baseline: "40 / day", observed: "310 / day", score: 55, severity: "medium", detected: DEMO_NOW - 9.5 * H },
  { id: "ANM-312", entity: "10.31.7.44", metric: "DNS queries", baseline: "600 / hr", observed: "1,150 / hr", score: 34, severity: "low", detected: DEMO_NOW - 13 * H },
  { id: "ANM-311", entity: "print-srv-02", metric: "Process starts", baseline: "20 / hr", observed: "29 / hr", score: 18, severity: "info", detected: DEMO_NOW - 19 * H },
];

export const baselineSeries = Array.from({ length: 24 }, (_, h) => {
  const baseline = 420 + Math.round(180 * Math.sin(((h - 7) / 24) * Math.PI * 2));
  const spike = h === 3 ? 340 : h === 14 ? 520 : h === 15 ? 260 : 0;
  return {
    hour: `${String(h).padStart(2, "0")}:00`,
    baseline,
    observed: baseline + int(-45, 45) + spike,
  };
});

/* ------------------------------ IP intelligence ---------------------------- */

export const IP_CLASSES = ["Malicious", "Suspicious", "Unknown", "Benign"] as const;
export type IpClass = (typeof IP_CLASSES)[number];

export type IpRecord = {
  ip: string;
  region: string;
  network: string;
  riskScore: number;
  classification: IpClass;
  severity: Severity;
  events: number;
  lastSeen: number;
};

const REGIONS = ["EU-West", "EU-East", "NA-East", "NA-West", "APAC-South", "APAC-North", "LATAM", "Internal"];
const NETWORKS = [
  "AS64496 Example Transit",
  "AS64501 Sample Hosting",
  "AS64505 Demo Cloud",
  "AS64510 Placeholder Telecom",
];

function classify(score: number): { classification: IpClass; severity: Severity } {
  if (score >= 85) return { classification: "Malicious", severity: "critical" };
  if (score >= 70) return { classification: "Malicious", severity: "high" };
  if (score >= 45) return { classification: "Suspicious", severity: "medium" };
  if (score >= 25) return { classification: "Unknown", severity: "low" };
  return { classification: "Benign", severity: "info" };
}

const seenIps = new Set<string>();
export const ipRecords: IpRecord[] = Array.from({ length: 28 }, () => {
  let ip = demoIp();
  while (seenIps.has(ip)) ip = demoIp();
  seenIps.add(ip);
  const internal = ip.startsWith("10.") || ip.startsWith("172.");
  const riskScore = internal ? int(2, 48) : int(8, 99);
  return {
    ip,
    region: internal ? "Internal" : pick(REGIONS.slice(0, 7)),
    network: internal ? "Private network" : pick(NETWORKS),
    riskScore,
    ...classify(riskScore),
    events: int(1, 420),
    lastSeen: DEMO_NOW - int(1, 2800) * 60 * 1000,
  };
}).sort((a, b) => b.riskScore - a.riskScore);

/* ---------------------------------- Reports -------------------------------- */

export const REPORT_STATUSES = ["Ready", "Scheduled", "Draft"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export type Report = {
  id: string;
  name: string;
  type: string;
  period: string;
  generated: number | null;
  status: ReportStatus;
};

const D = 24 * H;

export const reports: Report[] = [
  { id: "RPT-0612", name: "Weekly Threat Summary", type: "Executive", period: "7–13 Dec 2026", generated: DEMO_NOW - 2 * D, status: "Ready" },
  { id: "RPT-0611", name: "Incident Response Metrics", type: "Operations", period: "November 2026", generated: DEMO_NOW - 14 * D, status: "Ready" },
  { id: "RPT-0610", name: "Failed Authentication Review", type: "Compliance", period: "November 2026", generated: DEMO_NOW - 15 * D, status: "Ready" },
  { id: "RPT-0613", name: "Weekly Threat Summary", type: "Executive", period: "14–20 Dec 2026", generated: null, status: "Scheduled" },
  { id: "RPT-0614", name: "Monthly Security Posture", type: "Executive", period: "December 2026", generated: null, status: "Scheduled" },
  { id: "RPT-0609", name: "Endpoint Coverage Audit", type: "Operations", period: "Q4 2026", generated: null, status: "Draft" },
  { id: "RPT-0608", name: "Detection Rule Effectiveness", type: "Engineering", period: "Q4 2026", generated: null, status: "Draft" },
];

export const weeklyTrend = [
  { day: "Thu", events: 15820, incidents: 3 },
  { day: "Fri", events: 16410, incidents: 4 },
  { day: "Sat", events: 11980, incidents: 1 },
  { day: "Sun", events: 11240, incidents: 2 },
  { day: "Mon", events: 17630, incidents: 5 },
  { day: "Tue", events: 16990, incidents: 3 },
  { day: "Wed", events: totalEvents24h, incidents: 4 },
];
