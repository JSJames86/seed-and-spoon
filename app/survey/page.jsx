export const metadata = {
  title: 'Full Spoons Family Survey | Seed & Spoon',
  description: 'Participant survey for Full Spoons families. Share your experience to help us measure impact and keep the program running.',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

import SurveyPage from '@/components/survey/SurveyPage';
import { verifySurveyToken, SURVEY_PHASES, SURVEY_LANGUAGES, PILOT_WEEKS } from '@/lib/surveyLinks';

export default async function SurveyRoute({ searchParams }) {
  const params = await searchParams;
  const token = typeof params?.t === 'string' ? params.t : '';
  const phase = typeof params?.p === 'string' ? params.p : '';
  const week = Number(params?.w);
  const lang = SURVEY_LANGUAGES.includes(params?.lang) ? params.lang : 'en';

  const household = verifySurveyToken(token);
  const valid =
    Boolean(household) &&
    SURVEY_PHASES.includes(phase) &&
    (phase !== 'weekly' || (Number.isInteger(week) && week >= 1 && week <= PILOT_WEEKS));

  return (
    <SurveyPage
      valid={valid}
      token={valid ? token : ''}
      phase={valid ? phase : null}
      week={valid && phase === 'weekly' ? week : null}
      initialLang={lang}
    />
  );
}
