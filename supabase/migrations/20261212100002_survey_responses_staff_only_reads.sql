-- Family, donor, and volunteer accounts are all "authenticated". Survey answers
-- are only read server-side with the service role, so no signed-in account
-- should be able to read them directly.
drop policy if exists "Authenticated users can read survey responses" on public.survey_responses;
revoke select on public.survey_metrics from anon, authenticated;
revoke select on public.survey_outcomes_summary from anon, authenticated;
revoke execute on function public.hvs_positive(text, text) from authenticated;
