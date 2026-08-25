import i18next, { type i18n as I18nInstance } from 'i18next'
import { initReactI18next } from 'react-i18next'
import type { Lang } from './routes'

import commonFr from './locales/fr/common.json'
import commonEn from './locales/en/common.json'
import homeFr from './locales/fr/home.json'
import homeEn from './locales/en/home.json'
import coursesFr from './locales/fr/courses.json'
import coursesEn from './locales/en/courses.json'
import corporateFr from './locales/fr/corporate.json'
import corporateEn from './locales/en/corporate.json'
import trainersFr from './locales/fr/trainers.json'
import trainersEn from './locales/en/trainers.json'
import aboutFr from './locales/fr/about.json'
import aboutEn from './locales/en/about.json'
import contactFr from './locales/fr/contact.json'
import contactEn from './locales/en/contact.json'
import resourcesFr from './locales/fr/resources.json'
import resourcesEn from './locales/en/resources.json'
import faqFr from './locales/fr/faq.json'
import faqEn from './locales/en/faq.json'
import sessionsFr from './locales/fr/sessions.json'
import sessionsEn from './locales/en/sessions.json'
import enrollFr from './locales/fr/enroll.json'
import enrollEn from './locales/en/enroll.json'
import learnerFr from './locales/fr/learner.json'
import learnerEn from './locales/en/learner.json'
import legalFr from './locales/fr/legal.json'
import legalEn from './locales/en/legal.json'
import impactFr from './locales/fr/impact.json'
import impactEn from './locales/en/impact.json'
import adminFr from './locales/fr/admin.json'
import adminEn from './locales/en/admin.json'

const resources = {
  fr: {
    common: commonFr,
    home: homeFr,
    courses: coursesFr,
    corporate: corporateFr,
    trainers: trainersFr,
    about: aboutFr,
    contact: contactFr,
    resources: resourcesFr,
    faq: faqFr,
    sessions: sessionsFr,
    enroll: enrollFr,
    learner: learnerFr,
    legal: legalFr,
    impact: impactFr,
    admin: adminFr,
  },
  en: {
    common: commonEn,
    home: homeEn,
    courses: coursesEn,
    corporate: corporateEn,
    trainers: trainersEn,
    about: aboutEn,
    contact: contactEn,
    resources: resourcesEn,
    faq: faqEn,
    sessions: sessionsEn,
    enroll: enrollEn,
    learner: learnerEn,
    legal: legalEn,
    impact: impactEn,
    admin: adminEn,
  },
} as const

/**
 * Creates an isolated i18next instance for a single render pass.
 * SSG renders many routes in the same Node process (potentially concurrently),
 * so language state must never live on a shared/module-level singleton.
 */
export function createI18nInstance(lang: Lang): I18nInstance {
  const instance = i18next.createInstance()
  instance.use(initReactI18next).init({
    lng: lang,
    fallbackLng: 'fr',
    resources,
    defaultNS: 'common',
    ns: Object.keys(resources.fr),
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
  })
  return instance
}
