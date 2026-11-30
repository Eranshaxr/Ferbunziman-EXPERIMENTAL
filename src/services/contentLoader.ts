import { Course, DialectId, LanguagePack, Unit, VocabItem } from '../types/content';

import kurmanciCourseMeta from '../../content/kurmanci/course-a1.json';
import kurmanciVocab from '../../content/kurmanci/vocab.json';
import kurmanciU1 from '../../content/kurmanci/units/unit-01-greetings.json';

const kurmanciUnits: Unit[] = [kurmanciU1 as unknown as Unit];

const kurmanciCourse: Course = {
  id: kurmanciCourseMeta.id,
  dialect: 'kurmanci',
  level: 'A1',
  title: kurmanciCourseMeta.title,
  description: kurmanciCourseMeta.description,
  supportedScripts: ['hawar'],
  defaultScript: 'hawar',
  units: kurmanciUnits,
};

// Placeholder shell for Sorani before Step 5 populates all 5 Sorani units & bilingual script vocab
const soraniCourseStub: Course = {
  id: 'sorani-a1',
  dialect: 'sorani',
  level: 'A1',
  title: {
    de: 'Sorani A1 – Grundlagen',
    en: 'Sorani A1 – Foundations',
    tr: 'Sorani A1 – Temeller',
  },
  description: {
    de: 'Arabisch-persische Schrift (RTL) & Hawar-Schrift (LTR) – wird im nächsten Ausbauschritt geladen.',
    en: 'Arabic-Persian script (RTL) & Hawar script (LTR) – populated in the MVP expansion step.',
    tr: 'Arap-Fars (RTL) ve Hawar (LTR) alfabesi – MVP genişletme adımında eklenecek.',
  },
  supportedScripts: ['arabic', 'hawar'],
  defaultScript: 'arabic',
  units: [],
};

const LANGUAGE_PACKS: Record<DialectId, LanguagePack> = {
  kurmanci: {
    dialect: 'kurmanci',
    nativeName: { hawar: 'Kurmancî' },
    defaultDirection: 'ltr',
    courses: [kurmanciCourse],
    vocabulary: kurmanciVocab as unknown as Record<string, VocabItem>,
  },
  sorani: {
    dialect: 'sorani',
    nativeName: { hawar: 'Soranî', arabic: 'سۆرانی' },
    defaultDirection: 'rtl',
    courses: [soraniCourseStub],
    vocabulary: {},
  },
};

export function getLanguagePack(dialect: DialectId): LanguagePack {
  return LANGUAGE_PACKS[dialect];
}

export function getPrimaryCourse(dialect: DialectId): Course {
  return LANGUAGE_PACKS[dialect].courses[0];
}

export function getVocabItem(dialect: DialectId, vocabId: string): VocabItem | undefined {
  return LANGUAGE_PACKS[dialect].vocabulary[vocabId];
}
