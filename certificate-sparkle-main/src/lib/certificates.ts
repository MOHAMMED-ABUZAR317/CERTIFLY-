// Client-side certificate store using localStorage (mock backend)

export interface Organiser {
  orgName: string;
  logoDataUrl?: string;
  eventName: string;
  eventDate: string;
  venue: string;
  theme: string;
  description?: string;
  signatoryName: string;
  signatoryTitle: string;
  signatureDataUrl?: string;
}

export interface Certificate {
  code: string;
  participantName: string;
  rank: string;
  teamOrRoll?: string;
  email?: string;
  templateId: string;
  accentColor: string;
  organiser: Organiser;
  issuedAt: string;
  verifyUrl: string;
  revoked?: boolean;
}

export interface EventRecord {
  id: string;
  organiser: Organiser;
  templateId: string;
  accentColor: string;
  createdAt: string;
  codes: string[];
}

const STORAGE_KEY = "cert3d.certificates.v1";
const EVENTS_KEY = "cert3d.events.v1";

function safeStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function generateCode(prefix = "EVT"): string {
  const year = new Date().getFullYear();
  let s = "";
  const arr = new Uint32Array(5);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
    for (let i = 0; i < 5; i++) s += ALPHABET[arr[i] % ALPHABET.length];
  } else {
    for (let i = 0; i < 5; i++) s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return `${prefix}-${year}-${s}`;
}

export function saveCertificates(certs: Certificate[]) {
  const s = safeStorage();
  if (!s) return;
  const existing = loadAllCertificates();
  const map = new Map(existing.map((c) => [c.code, c]));
  for (const c of certs) map.set(c.code, c);
  s.setItem(STORAGE_KEY, JSON.stringify(Array.from(map.values())));
}

export function loadAllCertificates(): Certificate[] {
  const s = safeStorage();
  if (!s) return [];
  try {
    const raw = s.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Certificate[]) : [];
  } catch {
    return [];
  }
}

export function findCertificate(code: string): Certificate | null {
  const norm = code.trim().toUpperCase();
  return loadAllCertificates().find((c) => c.code.toUpperCase() === norm) ?? null;
}

export function saveEvent(evt: EventRecord) {
  const s = safeStorage();
  if (!s) return;
  const list = loadEvents();
  list.unshift(evt);
  s.setItem(EVENTS_KEY, JSON.stringify(list.slice(0, 50)));
}

export function loadEvents(): EventRecord[] {
  const s = safeStorage();
  if (!s) return [];
  try {
    const raw = s.getItem(EVENTS_KEY);
    return raw ? (JSON.parse(raw) as EventRecord[]) : [];
  } catch {
    return [];
  }
}

export function buildVerifyUrl(code: string): string {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  // Changed from /verify/${code} to /verify?code=${code}
  return `${origin}/verify?code=${code}`;
}

// --- Payload encoding so QR verification works on any device without a backend ---

// Compact payload — only what the verify page needs to display.
export interface CertPayload {
  c: string; // code
  n: string; // name
  r: string; // rank
  o: string; // org
  e: string; // event
  d: string; // date
  v?: string; // venue
  s?: string; // signatory
  st?: string; // signatory title
  t?: string; // team/roll
}

function toB64Url(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  const b64 = typeof btoa !== "undefined" ? btoa(s) : Buffer.from(bytes).toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(str: string): Uint8Array {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const bin = typeof atob !== "undefined" ? atob(b64) : Buffer.from(b64, "base64").toString("binary");
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function encodeCertPayload(cert: Certificate): string {
  const p: CertPayload = {
    c: cert.code,
    n: cert.participantName,
    r: cert.rank,
    o: cert.organiser.orgName,
    e: cert.organiser.eventName,
    d: cert.organiser.eventDate,
    v: cert.organiser.venue || undefined,
    s: cert.organiser.signatoryName || undefined,
    st: cert.organiser.signatoryTitle || undefined,
    t: cert.teamOrRoll || undefined,
  };
  const json = JSON.stringify(p);
  const bytes = new TextEncoder().encode(json);
  return toB64Url(bytes);
}

export function decodeCertPayload(str: string): CertPayload | null {
  try {
    const bytes = fromB64Url(str);
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as CertPayload;
  } catch {
    return null;
  }
}

// QR-encoded URL carries the payload so any scanner sees the details.
export function buildQRPayloadUrl(cert: Certificate): string {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  // Simplified to only pass the code to your new database-backed verify page
  return `${origin}/verify?code=${cert.code}`;
}
