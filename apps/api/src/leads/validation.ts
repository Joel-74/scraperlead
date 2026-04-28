import { randomUUID } from 'node:crypto';
import type { LeadStatus } from '@scraperlead/types';

export type ImportLeadPayload = {
  domain?: unknown;
  mainUrl?: unknown;
  source?: unknown;
  score?: unknown;
};

export type NormalizedImportLead = {
  id: string;
  domain: string;
  mainUrl: string;
  source: string;
  score: number;
  status: LeadStatus;
  updatedAt: Date;
};

const DEFAULT_SOURCE = 'manual:web-form';
const DEFAULT_STATUS: LeadStatus = 'NEW';
const DEFAULT_SCORE = 50;
const DOMAIN_PATTERN =
  /^(?=.{1,253}$)(?!-)[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function normalizeDomain(value: string) {
  return value.trim().toLowerCase().replace(/^\.+|\.+$/g, '');
}

function parseUrl(value: string) {
  try {
    return new URL(value);
  } catch {
    throw new ValidationError('mainUrl must be a valid absolute URL');
  }
}

function validateDomain(value: string) {
  if (!DOMAIN_PATTERN.test(value)) {
    throw new ValidationError('domain must be a valid hostname');
  }
}

function parseScore(value: unknown) {
  if (value === undefined || value === null || value === '') {
    return DEFAULT_SCORE;
  }

  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed)) {
    throw new ValidationError('score must be a finite number between 0 and 100');
  }

  const normalized = Math.round(parsed);
  if (normalized < 0 || normalized > 100) {
    throw new ValidationError('score must be between 0 and 100');
  }

  return normalized;
}

function parseSource(value: unknown) {
  if (value === undefined || value === null || value === '') {
    return DEFAULT_SOURCE;
  }

  if (!isNonEmptyString(value)) {
    throw new ValidationError('source must be a non-empty string');
  }

  const normalized = value.trim();
  if (normalized.length > 120) {
    throw new ValidationError('source must be 120 characters or fewer');
  }

  return normalized;
}

export function normalizeImportLeadPayload(payload: ImportLeadPayload): NormalizedImportLead {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ValidationError('payload must be a JSON object');
  }

  let mainUrl: string | undefined;
  let domainFromUrl: string | undefined;

  if (isNonEmptyString(payload.mainUrl)) {
    const url = parseUrl(payload.mainUrl.trim());
    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new ValidationError('mainUrl protocol must be http or https');
    }

    mainUrl = url.toString();
    domainFromUrl = normalizeDomain(url.hostname);
  }

  const rawDomain = isNonEmptyString(payload.domain) ? normalizeDomain(payload.domain) : domainFromUrl;
  if (!rawDomain) {
    throw new ValidationError('domain or mainUrl is required');
  }

  validateDomain(rawDomain);

  if (!mainUrl) {
    mainUrl = `https://${rawDomain}`;
  }

  const mainUrlHostname = normalizeDomain(parseUrl(mainUrl).hostname);
  if (mainUrlHostname !== rawDomain) {
    throw new ValidationError('domain and mainUrl hostname must match');
  }

  return {
    id: randomUUID(),
    domain: rawDomain,
    mainUrl,
    source: parseSource(payload.source),
    score: parseScore(payload.score),
    status: DEFAULT_STATUS,
    updatedAt: new Date(),
  };
}
