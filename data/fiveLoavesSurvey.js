/**
 * Full Spoons family survey — questions, sections, and all text in
 * English, Spanish, and French.
 *
 * Phases: baseline (before first kit) → weekly (each of 15 weekends) → endline.
 * Every question is optional (the consent notice promises families they can
 * skip anything). Field keys match columns in public.survey_responses.
 *
 * Outcome measures for funders (Dec 2026):
 *   - Hunger Vital Sign (hvs_worried, hvs_didnt_last): baseline + endline,
 *     30-day look-back. Spanish wording follows the USDA Spanish module;
 *     French is our translation — have a native speaker review before launch.
 *   - meals_eaten: weekly, 0-10 meal-equivalents per child's kit.
 */

export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
];

export const PILOT_WEEKS = 15;

const HVS_OPTIONS = {
  often_true: { en: 'Often true', es: 'Muchas veces es cierto', fr: 'Souvent vrai' },
  sometimes_true: { en: 'Sometimes true', es: 'A veces es cierto', fr: 'Parfois vrai' },
  never_true: { en: 'Never true', es: 'Nunca es cierto', fr: 'Jamais vrai' },
};

const YES_NO = {
  yes: { en: 'Yes', es: 'Sí', fr: 'Oui' },
  no: { en: 'No', es: 'No', fr: 'Non' },
};

/**
 * type: number | scale (row of buttons min..max) | choice | yesno | text | textarea
 */
export const FIELDS = {
  children_served: {
    type: 'number', min: 0, max: 20,
    label: {
      en: 'How many children in your home receive kits?',
      es: '¿Cuántos niños en su hogar reciben los kits?',
      fr: "Combien d'enfants de votre foyer reçoivent les kits ?",
    },
  },
  adults_in_home: {
    type: 'number', min: 0, max: 20,
    label: {
      en: 'How many adults live in your home?',
      es: '¿Cuántos adultos viven en su hogar?',
      fr: "Combien d'adultes vivent dans votre foyer ?",
    },
  },
  zip: {
    type: 'text', inputMode: 'numeric', maxLength: 5,
    label: { en: 'ZIP code', es: 'Código postal', fr: 'Code postal (ZIP)' },
  },
  trips_per_week: {
    type: 'number', min: 0, max: 50,
    label: {
      en: 'How many separate trips does your household make in a week to get groceries or prepared meals?',
      es: '¿Cuántos viajes separados hace su hogar en una semana para conseguir comestibles o comidas preparadas?',
      fr: 'Combien de déplacements séparés votre foyer fait-il par semaine pour acheter des courses ou des repas préparés ?',
    },
    help: {
      en: 'Count each trip, even to different stores.',
      es: 'Cuente cada viaje, aunque sea a tiendas diferentes.',
      fr: 'Comptez chaque déplacement, même dans des magasins différents.',
    },
  },
  miles_round_trip: {
    type: 'number', min: 0, max: 200, step: 0.5,
    label: {
      en: 'About how many miles is one round trip to where you usually get groceries?',
      es: 'Aproximadamente, ¿cuántas millas es un viaje de ida y vuelta al lugar donde normalmente compra comida?',
      fr: "Environ combien de miles fait un aller-retour jusqu'à l'endroit où vous faites habituellement vos courses ?",
    },
    help: { en: 'A guess is fine.', es: 'Un cálculo aproximado está bien.', fr: 'Une estimation suffit.' },
  },
  delivery_times_per_week: {
    type: 'number', min: 0, max: 50,
    label: {
      en: 'How many times a week do you pay for grocery or meal delivery?',
      es: '¿Cuántas veces a la semana paga por entrega de comestibles o comidas a domicilio?',
      fr: 'Combien de fois par semaine payez-vous une livraison de courses ou de repas ?',
    },
  },
  delivery_fee_each: {
    type: 'number', min: 0, max: 500, step: 0.01, prefix: '$',
    label: {
      en: 'About how much is the delivery fee each time?',
      es: 'Aproximadamente, ¿cuánto paga de cargo por entrega cada vez?',
      fr: 'Environ combien coûtent les frais de livraison à chaque fois ?',
    },
  },
  delivery_total_paid: {
    type: 'number', min: 0, max: 2000, step: 0.01, prefix: '$',
    label: {
      en: 'This week, about how much did you pay in delivery fees in total?',
      es: 'Esta semana, ¿cuánto pagó en total por cargos de entrega?',
      fr: 'Cette semaine, combien avez-vous payé au total en frais de livraison ?',
    },
  },
  meals_from_stock: {
    type: 'number', min: 0, max: 50,
    label: {
      en: 'How many meals in a week does your household make mostly from food you already have at home (not the kit)?',
      es: '¿Cuántas comidas a la semana prepara su hogar principalmente con alimentos que ya tiene en casa (sin contar el kit)?',
      fr: 'Combien de repas par semaine votre foyer prépare-t-il surtout avec des aliments que vous avez déjà à la maison (sans compter le kit) ?',
    },
  },
  hours_per_week: {
    type: 'number', min: 0, max: 100, step: 0.5,
    label: {
      en: 'About how many hours a week does your household spend planning, shopping for, and traveling to get groceries or meals?',
      es: 'Aproximadamente, ¿cuántas horas a la semana dedica su hogar a planear, comprar y trasladarse para conseguir comestibles o comidas?',
      fr: "Environ combien d'heures par semaine votre foyer passe-t-il à planifier, faire les courses et se déplacer pour obtenir de la nourriture ou des repas ?",
    },
  },

  // Hunger Vital Sign (30-day look-back)
  hvs_worried: {
    type: 'choice', options: HVS_OPTIONS,
    label: {
      en: '"We worried whether our food would run out before we got money to buy more."',
      es: '"Nos preocupaba que la comida se nos acabara antes de tener dinero para comprar más."',
      fr: '« Nous nous sommes inquiétés que la nourriture vienne à manquer avant d\'avoir l\'argent pour en acheter davantage. »',
    },
  },
  hvs_didnt_last: {
    type: 'choice', options: HVS_OPTIONS,
    label: {
      en: '"The food we bought just didn\'t last and we didn\'t have money to get more."',
      es: '"La comida que compramos no duró y no teníamos dinero para comprar más."',
      fr: '« La nourriture que nous avions achetée n\'a pas suffi et nous n\'avions pas d\'argent pour en racheter. »',
    },
  },

  hardest_part: {
    type: 'textarea',
    label: {
      en: "What's the hardest part of getting meals on the table in a normal week?",
      es: '¿Qué es lo más difícil de poner comida en la mesa en una semana normal?',
      fr: 'Quelle est la partie la plus difficile pour mettre des repas sur la table au cours d\'une semaine normale ?',
    },
  },

  // Weekly consumption
  meals_eaten: {
    type: 'scale', min: 0, max: 10,
    label: {
      en: "Each child's kit had 10 meals this weekend. About how many were eaten?",
      es: 'El kit de cada niño tenía 10 comidas este fin de semana. Aproximadamente, ¿cuántas se comieron?',
      fr: 'Le kit de chaque enfant contenait 10 repas ce week-end. Environ combien ont été mangés ?',
    },
    help: {
      en: 'If more than one child is in the program, give your best average. A guess is fine.',
      es: 'Si tiene más de un niño en el programa, dé un promedio aproximado. Un cálculo aproximado está bien.',
      fr: "Si plus d'un enfant participe au programme, donnez une moyenne approximative. Une estimation suffit.",
    },
  },
  kit_condition_ok: {
    type: 'yesno', options: YES_NO,
    label: {
      en: 'Did the kit arrive in good condition (sealed and cold)?',
      es: '¿El kit llegó en buenas condiciones (sellado y frío)?',
      fr: 'Le kit est-il arrivé en bon état (scellé et froid) ?',
    },
  },
  kit_condition_issue: {
    type: 'textarea', showIf: { field: 'kit_condition_ok', equals: 'no' },
    label: { en: 'What was wrong?', es: '¿Qué problema tuvo?', fr: 'Quel était le problème ?' },
  },

  // Endline experience
  recommend_score: {
    type: 'scale', min: 0, max: 10,
    label: {
      en: 'How likely are you to recommend Full Spoons to a family you know?',
      es: '¿Qué tan probable es que recomiende Full Spoons a una familia que conoce?',
      fr: 'Quelle est la probabilité que vous recommandiez Full Spoons à une famille que vous connaissez ?',
    },
    help: {
      en: '0 = not at all likely, 10 = very likely',
      es: '0 = nada probable, 10 = muy probable',
      fr: '0 = pas du tout probable, 10 = très probable',
    },
  },
  feeding_ease: {
    type: 'choice',
    options: {
      much_easier: { en: 'Much easier', es: 'Mucho más fácil', fr: 'Beaucoup plus facile' },
      a_little_easier: { en: 'A little easier', es: 'Un poco más fácil', fr: 'Un peu plus facile' },
      no_change: { en: 'About the same', es: 'Más o menos igual', fr: 'À peu près pareil' },
      harder: { en: 'Harder', es: 'Más difícil', fr: 'Plus difficile' },
    },
    label: {
      en: 'Compared with before the program, feeding your children is now…',
      es: 'Comparado con antes del programa, alimentar a sus hijos ahora es…',
      fr: 'Par rapport à avant le programme, nourrir vos enfants est maintenant…',
    },
  },
  kit_difference: {
    type: 'textarea',
    label: {
      en: 'What difference, if any, did the kits make for your family?',
      es: '¿Qué diferencia hicieron los kits para su familia, si alguna?',
      fr: 'Quelle différence les kits ont-ils faite pour votre famille, le cas échéant ?',
    },
  },
  improvement_suggestions: {
    type: 'textarea',
    label: { en: 'What could we do better?', es: '¿Qué podríamos mejorar?', fr: 'Que pourrions-nous améliorer ?' },
  },
};

const HVS_SECTION = {
  title: { en: 'The past 30 days', es: 'Los últimos 30 días', fr: 'Les 30 derniers jours' },
  intro: {
    en: 'For each statement, tell us how true it was for your household in the past 30 days.',
    es: 'Para cada frase, díganos qué tan cierta fue para su hogar en los últimos 30 días.',
    fr: 'Pour chaque phrase, dites-nous à quel point elle a été vraie pour votre foyer au cours des 30 derniers jours.',
  },
  fields: ['hvs_worried', 'hvs_didnt_last'],
};

export const PHASES = {
  baseline: {
    title: { en: 'Before your first kit', es: 'Antes de su primer kit', fr: 'Avant votre premier kit' },
    time: { en: 'About 3 minutes', es: 'Unos 3 minutos', fr: 'Environ 3 minutes' },
    sections: [
      {
        title: { en: 'About your home', es: 'Sobre su hogar', fr: 'À propos de votre foyer' },
        fields: ['children_served', 'adults_in_home', 'zip'],
      },
      HVS_SECTION,
      {
        title: { en: 'A normal week', es: 'Una semana normal', fr: 'Une semaine normale' },
        intro: {
          en: 'Think about a normal week before the kits.',
          es: 'Piense en una semana normal antes de los kits.',
          fr: 'Pensez à une semaine normale avant les kits.',
        },
        fields: ['trips_per_week', 'miles_round_trip', 'delivery_times_per_week', 'delivery_fee_each', 'meals_from_stock', 'hours_per_week'],
      },
      {
        title: { en: 'In your own words', es: 'En sus propias palabras', fr: 'Avec vos propres mots' },
        fields: ['hardest_part'],
      },
    ],
  },
  weekly: {
    title: { en: 'Weekend {w} check-in', es: 'Revisión del fin de semana {w}', fr: 'Point du week-end {w}' },
    time: { en: 'Under a minute', es: 'Menos de un minuto', fr: "Moins d'une minute" },
    sections: [
      {
        title: { en: "This weekend's kit", es: 'El kit de este fin de semana', fr: 'Le kit de ce week-end' },
        fields: ['meals_eaten', 'kit_condition_ok', 'kit_condition_issue'],
      },
      {
        title: { en: 'This past week', es: 'Esta semana', fr: 'Cette semaine' },
        intro: {
          en: 'Think about this past week.',
          es: 'Piense en esta última semana.',
          fr: 'Pensez à la semaine qui vient de passer.',
        },
        fields: ['trips_per_week', 'delivery_times_per_week', 'delivery_total_paid', 'meals_from_stock', 'hours_per_week'],
      },
    ],
  },
  endline: {
    title: { en: 'End of the program', es: 'Fin del programa', fr: 'Fin du programme' },
    time: { en: 'About 3 minutes', es: 'Unos 3 minutos', fr: 'Environ 3 minutes' },
    sections: [
      HVS_SECTION,
      {
        title: { en: 'A normal week now', es: 'Una semana normal ahora', fr: 'Une semaine normale maintenant' },
        intro: {
          en: 'Think about a normal week now, with the kits.',
          es: 'Piense en una semana normal ahora, con los kits.',
          fr: 'Pensez à une semaine normale maintenant, avec les kits.',
        },
        fields: ['trips_per_week', 'miles_round_trip', 'delivery_times_per_week', 'delivery_fee_each', 'meals_from_stock', 'hours_per_week'],
      },
      {
        title: { en: 'Your experience', es: 'Su experiencia', fr: 'Votre expérience' },
        fields: ['recommend_score', 'feeding_ease', 'kit_difference', 'improvement_suggestions'],
      },
    ],
  },
};

export const UI = {
  en: {
    title: 'Full Spoons Family Survey',
    language: 'Language',
    consent:
      'Taking this survey is completely voluntary. Your answers will not affect whether your family receives meals — that never changes. We use a code, not your name, and your answers are kept private. You can skip any question or stop at any time. We ask only so we can show funders the program works and keep it running.',
    optional: 'Every question is optional.',
    submit: 'Send my answers',
    submitting: 'Sending…',
    thanksTitle: 'Thank you!',
    thanksBody: 'Your answers were received. They help us keep Full Spoons going for your family and others.',
    alreadyDone: 'We already have your answers for this survey. Thank you!',
    errorGeneric: 'Something went wrong. Please try again.',
    errorEmpty: 'Please answer at least one question.',
    invalidTitle: "This link isn't working",
    invalidBody:
      "Please use the survey link we texted or emailed you. If it still doesn't work, reply to our message or email hello@seedandspoon.org.",
    questions: 'Questions?',
  },
  es: {
    title: 'Encuesta para familias de Full Spoons',
    language: 'Idioma',
    consent:
      'Esta encuesta es completamente voluntaria. Sus respuestas no afectarán si su familia recibe comidas; eso nunca cambia. Usamos un código, no su nombre, y sus respuestas se mantienen privadas. Puede saltar cualquier pregunta o detenerse en cualquier momento. Preguntamos solo para mostrar a quienes nos financian que el programa funciona y poder mantenerlo.',
    optional: 'Todas las preguntas son opcionales.',
    submit: 'Enviar mis respuestas',
    submitting: 'Enviando…',
    thanksTitle: '¡Gracias!',
    thanksBody: 'Recibimos sus respuestas. Nos ayudan a mantener Full Spoons para su familia y otras.',
    alreadyDone: 'Ya tenemos sus respuestas para esta encuesta. ¡Gracias!',
    errorGeneric: 'Algo salió mal. Por favor, inténtelo de nuevo.',
    errorEmpty: 'Por favor, responda al menos una pregunta.',
    invalidTitle: 'Este enlace no funciona',
    invalidBody:
      'Use el enlace de la encuesta que le enviamos por mensaje de texto o correo electrónico. Si aún no funciona, responda a nuestro mensaje o escriba a hello@seedandspoon.org.',
    questions: '¿Preguntas?',
  },
  fr: {
    title: 'Questionnaire des familles Full Spoons',
    language: 'Langue',
    consent:
      "Ce questionnaire est entièrement facultatif. Vos réponses n'auront aucun effet sur les repas que reçoit votre famille ; cela ne change jamais. Nous utilisons un code, pas votre nom, et vos réponses restent confidentielles. Vous pouvez sauter n'importe quelle question ou arrêter à tout moment. Nous posons ces questions uniquement pour montrer à nos donateurs que le programme fonctionne et pouvoir le maintenir.",
    optional: 'Toutes les questions sont facultatives.',
    submit: 'Envoyer mes réponses',
    submitting: 'Envoi…',
    thanksTitle: 'Merci !',
    thanksBody: 'Nous avons bien reçu vos réponses. Elles nous aident à maintenir Full Spoons pour votre famille et d\'autres.',
    alreadyDone: 'Nous avons déjà vos réponses pour ce questionnaire. Merci !',
    errorGeneric: "Une erreur s'est produite. Veuillez réessayer.",
    errorEmpty: 'Veuillez répondre à au moins une question.',
    invalidTitle: 'Ce lien ne fonctionne pas',
    invalidBody:
      "Veuillez utiliser le lien du questionnaire que nous vous avons envoyé par SMS ou par e-mail. S'il ne fonctionne toujours pas, répondez à notre message ou écrivez à hello@seedandspoon.org.",
    questions: 'Des questions ?',
  },
};

/** Text messages that carry each link. {url} and {w} are filled in. */
export const SMS = {
  baseline: {
    en: "Seed & Spoon: Before your first Full Spoons kit, please take our short survey (about 3 min). It's optional and won't affect your meals. {url}",
    es: 'Seed & Spoon: Antes de su primer kit de Full Spoons, por favor responda nuestra breve encuesta (unos 3 min). Es opcional y no afecta sus comidas. {url}',
    fr: 'Seed & Spoon : Avant votre premier kit Full Spoons, merci de répondre à notre court questionnaire (environ 3 min). C\'est facultatif et cela n\'a aucun effet sur vos repas. {url}',
  },
  weekly: {
    en: 'Seed & Spoon: Quick Full Spoons check-in for weekend {w} (under 1 min). How many of the 10 meals were eaten? {url}',
    es: 'Seed & Spoon: Revisión rápida de Full Spoons del fin de semana {w} (menos de 1 min). ¿Cuántas de las 10 comidas se comieron? {url}',
    fr: "Seed & Spoon : Petit point Full Spoons pour le week-end {w} (moins d'1 min). Combien des 10 repas ont été mangés ? {url}",
  },
  endline: {
    en: 'Seed & Spoon: Thank you for being part of Full Spoons! Please tell us how it went (about 3 min, optional). {url}',
    es: 'Seed & Spoon: ¡Gracias por ser parte de Full Spoons! Cuéntenos cómo le fue (unos 3 min, opcional). {url}',
    fr: "Seed & Spoon : Merci d'avoir participé à Full Spoons ! Dites-nous comment ça s'est passé (environ 3 min, facultatif). {url}",
  },
};

/** Field keys each phase may submit (used by the API to drop anything else). */
export function phaseFieldKeys(phase) {
  return (PHASES[phase]?.sections || []).flatMap(s => s.fields);
}
