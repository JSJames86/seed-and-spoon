import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verifySurveyToken, SURVEY_PHASES, SURVEY_LANGUAGES, PILOT_WEEKS } from '@/lib/surveyLinks';
import { FIELDS, phaseFieldKeys } from '@/data/fiveLoavesSurvey';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function bad(message, status = 400) {
  return NextResponse.json({ error: 'Validation failed', message }, { status });
}

/** Clean one answer according to its field config. Returns undefined to drop it. */
function cleanValue(key, raw) {
  const field = FIELDS[key];
  if (!field || raw === '' || raw === null || raw === undefined) return undefined;

  switch (field.type) {
    case 'number':
    case 'scale': {
      const n = Number(raw);
      if (!Number.isFinite(n) || n < field.min || n > field.max) {
        throw new Error(`${key} must be between ${field.min} and ${field.max}`);
      }
      return n;
    }
    case 'choice':
      if (!Object.prototype.hasOwnProperty.call(field.options, raw)) throw new Error(`Invalid value for ${key}`);
      return raw;
    case 'yesno':
      if (raw === 'yes' || raw === true) return true;
      if (raw === 'no' || raw === false) return false;
      throw new Error(`Invalid value for ${key}`);
    case 'text':
    case 'textarea': {
      const s = String(raw).trim().slice(0, 2000);
      return s || undefined;
    }
    default:
      return undefined;
  }
}

export async function POST(request) {
  try {
    const data = await request.json();

    // The household code comes only from the signed link, never from the form body.
    const householdId = verifySurveyToken(data.token);
    if (!householdId) return bad('This survey link is not valid.', 401);

    const phase = data.phase;
    if (!SURVEY_PHASES.includes(phase)) return bad('Phase must be baseline, weekly, or endline');

    let weekNumber = null;
    if (phase === 'weekly') {
      weekNumber = Number(data.week_number);
      if (!Number.isInteger(weekNumber) || weekNumber < 1 || weekNumber > PILOT_WEEKS) {
        return bad(`Week number (1-${PILOT_WEEKS}) is required for weekly check-ins`);
      }
    }

    const row = {
      household_id: householdId,
      phase,
      week_number: weekNumber,
      survey_date: new Date().toISOString().split('T')[0],
      response_language: SURVEY_LANGUAGES.includes(data.lang) ? data.lang : 'en',
    };

    const answers = data.answers && typeof data.answers === 'object' ? data.answers : {};
    let answered = 0;
    try {
      for (const key of phaseFieldKeys(phase)) {
        const value = cleanValue(key, answers[key]);
        if (value !== undefined) {
          row[key] = value;
          answered += 1;
        }
      }
    } catch (e) {
      return bad(e.message);
    }
    if (answered === 0) return bad('Please answer at least one question.');
    if (row.zip && !/^\d{5}$/.test(row.zip)) delete row.zip;
    if (row.kit_condition_ok !== false) delete row.kit_condition_issue;

    if (!supabaseUrl || !supabaseServiceKey) {
      return NextResponse.json(
        { error: 'Server configuration error', message: 'Database not configured' },
        { status: 503 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    const { data: inserted, error: dbError } = await supabase
      .from('survey_responses')
      .insert([row])
      .select('id');

    if (dbError) {
      // Unique indexes allow one baseline, one endline, and one check-in per week per household.
      if (dbError.code === '23505') {
        return NextResponse.json({ error: 'duplicate', message: 'Already submitted' }, { status: 409 });
      }
      console.error('[Surveys API] Supabase error:', dbError);
      return NextResponse.json({ error: 'Database error', message: 'Could not save your answers.' }, { status: 500 });
    }

    return NextResponse.json(
      { success: true, message: 'Survey response recorded', id: inserted?.[0]?.id },
      { status: 201 }
    );
  } catch (err) {
    console.error('[Surveys API] Error:', err);
    return NextResponse.json(
      { error: 'Internal server error', message: 'Failed to process survey. Please try again.' },
      { status: 500 }
    );
  }
}
