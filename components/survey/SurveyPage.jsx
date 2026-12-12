'use client';

import { useEffect, useState } from 'react';
import { FIELDS, LANGUAGES, PHASES, UI } from '@/data/fiveLoavesSurvey';

const inputClass =
  'w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-base ' +
  'focus:outline-none focus:ring-2 focus:ring-green-700 focus:border-transparent';

function pillClass(selected) {
  return `rounded-lg border px-3 py-3 text-base font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-green-700 ${
    selected
      ? 'bg-green-700 border-green-700 text-white'
      : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-800 dark:text-gray-100 hover:border-green-700'
  }`;
}

function Question({ name, field, lang, value, onChange }) {
  const id = `q-${name}`;
  const label = field.label[lang];
  const help = field.help?.[lang];

  if (field.type === 'scale' || field.type === 'choice' || field.type === 'yesno') {
    const choices =
      field.type === 'scale'
        ? Array.from({ length: field.max - field.min + 1 }, (_, i) => {
            const v = String(field.min + i);
            return { value: v, label: v };
          })
        : Object.entries(field.options).map(([v, labels]) => ({ value: v, label: labels[lang] }));

    const grid =
      field.type === 'scale'
        ? 'grid grid-cols-6 sm:grid-cols-11 gap-2'
        : field.type === 'yesno'
          ? 'grid grid-cols-2 gap-2'
          : 'grid grid-cols-1 gap-2';

    return (
      <fieldset className="space-y-2">
        <legend className="text-base font-medium text-gray-900 dark:text-white mb-2">{label}</legend>
        {help && <p className="text-sm text-gray-600 dark:text-gray-400 -mt-1 mb-2">{help}</p>}
        <div className={grid} role="radiogroup" aria-label={label}>
          {choices.map(c => {
            const selected = value === c.value;
            return (
              <button
                key={c.value}
                type="button"
                role="radio"
                aria-checked={selected}
                className={`${pillClass(selected)} ${field.type === 'choice' ? 'text-left' : ''}`}
                onClick={() => onChange(name, selected ? '' : c.value)}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  }

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-base font-medium text-gray-900 dark:text-white">
        {label}
      </label>
      {help && <p className="text-sm text-gray-600 dark:text-gray-400">{help}</p>}
      {field.type === 'textarea' ? (
        <textarea id={id} rows={3} maxLength={2000} className={inputClass} value={value || ''} onChange={e => onChange(name, e.target.value)} />
      ) : (
        <div className="flex items-center gap-2">
          {field.prefix && <span className="text-gray-600 dark:text-gray-400 text-lg">{field.prefix}</span>}
          <input
            id={id}
            type={field.type === 'number' ? 'number' : 'text'}
            inputMode={field.inputMode || (field.type === 'number' ? 'decimal' : undefined)}
            min={field.min}
            max={field.max}
            step={field.step || 1}
            maxLength={field.maxLength}
            className={`${inputClass} ${field.type === 'number' ? 'max-w-[10rem]' : ''}`}
            value={value || ''}
            onChange={e => onChange(name, e.target.value)}
          />
        </div>
      )}
    </div>
  );
}

export default function SurveyPage({ valid, token, phase, week, initialLang = 'en' }) {
  const [lang, setLang] = useState(initialLang);
  const [answers, setAnswers] = useState({});
  const [status, setStatus] = useState('idle'); // idle | submitting | done | duplicate | error
  const [message, setMessage] = useState('');
  const t = UI[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  function changeLang(code) {
    setLang(code);
    const url = new URL(window.location.href);
    url.searchParams.set('lang', code);
    window.history.replaceState(null, '', url.toString());
  }

  function onChange(name, value) {
    setAnswers(prev => ({ ...prev, [name]: value }));
    if (status === 'error') setStatus('idle');
  }

  async function onSubmit(e) {
    e.preventDefault();
    const filled = Object.values(answers).some(v => v !== '' && v != null);
    if (!filled) {
      setStatus('error');
      setMessage(t.errorEmpty);
      return;
    }
    setStatus('submitting');
    try {
      const res = await fetch('/api/surveys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, phase, week_number: week, lang, answers }),
      });
      if (res.status === 409) {
        setStatus('duplicate');
        return;
      }
      if (!res.ok) throw new Error('failed');
      setStatus('done');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setStatus('error');
      setMessage(t.errorGeneric);
    }
  }

  const languagePicker = (
    <div className="flex justify-center gap-2 mb-6" role="group" aria-label={t.language}>
      {LANGUAGES.map(l => (
        <button
          key={l.code}
          type="button"
          lang={l.code}
          aria-pressed={lang === l.code}
          onClick={() => changeLang(l.code)}
          className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
            lang === l.code
              ? 'bg-green-700 border-green-700 text-white'
              : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:border-green-700'
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );

  const shell = children => (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12">
        {languagePicker}
        {children}
        <p className="mt-10 text-center text-sm text-gray-500 dark:text-gray-400">
          {t.questions}{' '}
          <a className="underline" href="mailto:hello@seedandspoon.org">hello@seedandspoon.org</a>
        </p>
      </div>
    </div>
  );

  if (!valid) {
    return shell(
      <div className="text-center bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t.invalidTitle}</h1>
        <p className="mt-3 text-gray-700 dark:text-gray-300">{t.invalidBody}</p>
      </div>
    );
  }

  if (status === 'done' || status === 'duplicate') {
    return shell(
      <div className="text-center bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-green-800 dark:text-green-300">{t.thanksTitle}</h1>
        <p className="mt-3 text-gray-700 dark:text-gray-300">{status === 'done' ? t.thanksBody : t.alreadyDone}</p>
      </div>
    );
  }

  const config = PHASES[phase];
  const phaseTitle = config.title[lang].replace('{w}', String(week ?? ''));

  return shell(
    <>
      <div className="text-center mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{t.title}</h1>
        <p className="mt-2 text-lg text-gray-700 dark:text-gray-300">{phaseTitle}</p>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{config.time[lang]}</p>
      </div>

      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 mb-8">
        <p className="text-sm text-green-800 dark:text-green-200 leading-relaxed">{t.consent}</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-10" noValidate>
        {config.sections.map((section, i) => (
          <section key={i} className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{section.title[lang]}</h2>
              {section.intro && <p className="mt-1 text-gray-600 dark:text-gray-400">{section.intro[lang]}</p>}
            </div>
            {section.fields.map(name => {
              const field = FIELDS[name];
              if (field.showIf && answers[field.showIf.field] !== field.showIf.equals) return null;
              return <Question key={name} name={name} field={field} lang={lang} value={answers[name]} onChange={onChange} />;
            })}
          </section>
        ))}

        <p className="text-sm text-gray-500 dark:text-gray-400">{t.optional}</p>

        {status === 'error' && (
          <p role="alert" className="rounded-lg bg-red-50 border border-red-200 text-red-800 p-3 text-sm">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={status === 'submitting'}
          className="w-full py-4 px-6 rounded-lg bg-green-700 text-white text-lg font-semibold hover:bg-green-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {status === 'submitting' ? t.submitting : t.submit}
        </button>
      </form>
    </>
  );
}
