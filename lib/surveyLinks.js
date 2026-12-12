/**
 * Signed survey links for 5 Loaves families (server-only).
 *
 * A link carries the family's household code (e.g. HH-07) plus an HMAC
 * signature, so a family never types their code and nobody can submit
 * answers for another household by editing the URL.
 *
 *   /survey?t=HH-07.<sig>&p=weekly&w=3&lang=es
 *
 * Requires SURVEY_LINK_SECRET (any long random string) in the environment.
 */

import { createHmac, timingSafeEqual } from 'node:crypto';

export const SURVEY_PHASES = ['baseline', 'weekly', 'endline'];
export const SURVEY_LANGUAGES = ['en', 'es', 'fr'];
export const PILOT_WEEKS = 15;

const HOUSEHOLD_RE = /^[A-Z0-9-]{2,20}$/;

function getSecret() {
  const secret = process.env.SURVEY_LINK_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('SURVEY_LINK_SECRET is missing or too short');
  }
  return secret;
}

function sign(householdId) {
  return createHmac('sha256', getSecret())
    .update(`5loaves-survey:${householdId}`)
    .digest('base64url')
    .slice(0, 22);
}

export function normalizeHousehold(code) {
  return String(code || '').trim().toUpperCase();
}

/** Build the token for a household code. */
export function createSurveyToken(householdId) {
  const hh = normalizeHousehold(householdId);
  if (!HOUSEHOLD_RE.test(hh)) throw new Error(`Invalid household code: ${householdId}`);
  return `${hh}.${sign(hh)}`;
}

/** Returns the household code if the token is valid, otherwise null. */
export function verifySurveyToken(token) {
  if (typeof token !== 'string') return null;
  const dot = token.lastIndexOf('.');
  if (dot < 1) return null;
  const hh = normalizeHousehold(token.slice(0, dot));
  const sig = token.slice(dot + 1);
  if (!HOUSEHOLD_RE.test(hh)) return null;
  let expected;
  try {
    expected = sign(hh);
  } catch {
    return null;
  }
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return hh;
}

/** Full URL for a family's survey link. */
export function buildSurveyUrl({ baseUrl, householdId, phase, week, lang = 'en' }) {
  if (!SURVEY_PHASES.includes(phase)) throw new Error(`Invalid phase: ${phase}`);
  const params = new URLSearchParams({ t: createSurveyToken(householdId), p: phase });
  if (phase === 'weekly') {
    const w = Number(week);
    if (!Number.isInteger(w) || w < 1 || w > PILOT_WEEKS) throw new Error(`Week must be 1-${PILOT_WEEKS}`);
    params.set('w', String(w));
  }
  params.set('lang', SURVEY_LANGUAGES.includes(lang) ? lang : 'en');
  return `${baseUrl.replace(/\/$/, '')}/survey?${params.toString()}`;
}
