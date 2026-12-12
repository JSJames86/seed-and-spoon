#!/usr/bin/env node
/**
 * Print 5 Loaves survey links + ready-to-send text messages.
 *
 * Usage:
 *   SURVEY_LINK_SECRET=... node scripts/survey-links.mjs <phase> [week] HH-01:es HH-02 HH-03:fr ...
 *
 *   phase   baseline | weekly | endline
 *   week    1-15 (weekly only)
 *   HH-xx   household code, optionally :en / :es / :fr for the family's language
 *
 * Example:
 *   node scripts/survey-links.mjs weekly 3 HH-01 HH-02:es HH-07:fr
 *
 * Optional: SURVEY_BASE_URL (default https://seedandspoon.org)
 * The secret must match the SURVEY_LINK_SECRET set in Vercel.
 */

import { buildSurveyUrl } from '../lib/surveyLinks.js';
import { SMS } from '../data/fiveLoavesSurvey.js';

const [phase, ...rest] = process.argv.slice(2);
const baseUrl = process.env.SURVEY_BASE_URL || 'https://seedandspoon.org';

if (!['baseline', 'weekly', 'endline'].includes(phase)) {
  console.error('Usage: node scripts/survey-links.mjs <baseline|weekly|endline> [week] HH-01[:es|:fr] ...');
  process.exit(1);
}

let week;
if (phase === 'weekly') week = Number(rest.shift());

const households = rest;
if (households.length === 0) {
  console.error('List at least one household code, e.g. HH-01 or HH-02:es');
  process.exit(1);
}

for (const entry of households) {
  const [code, langRaw] = entry.split(':');
  const lang = ['en', 'es', 'fr'].includes(langRaw) ? langRaw : 'en';
  const url = buildSurveyUrl({ baseUrl, householdId: code, phase, week, lang });
  const text = SMS[phase][lang].replace('{url}', url).replace('{w}', String(week ?? ''));
  console.log(`\n${code.toUpperCase()} (${lang})\n${text}`);
}
console.log('');
