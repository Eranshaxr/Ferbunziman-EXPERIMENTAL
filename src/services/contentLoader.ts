import { Course, DialectId, LanguagePack, Unit, VocabItem } from '../types/content';

import kurmanciCourseMeta from '../../content/kurmanci/course-a1.json';
import kurmanciVocab from '../../content/kurmanci/vocab.json';
import kurmanciU1 from '../../content/kurmanci/units/unit-01-greetings.json';
import kurmanciU2 from '../../content/kurmanci/units/unit-02-introductions.json';
import kurmanciU3 from '../../content/kurmanci/units/unit-03-numbers.json';
import kurmanciU4 from '../../content/kurmanci/units/unit-04-family.json';
import kurmanciU5 from '../../content/kurmanci/units/unit-05-food-drink.json';

import soraniCourseMeta from '../../content/sorani/course-a1.json';
import soraniVocab from '../../content/sorani/vocab.json';
import soraniU1 from '../../content/sorani/units/unit-01-greetings.json';
import soraniU2 from '../../content/sorani/units/unit-02-introductions.json';
import soraniU3 from '../../content/sorani/units/unit-03-numbers.json';
import soraniU4 from '../../content/sorani/units/unit-04-family.json';
import soraniU5 from '../../content/sorani/units/unit-05-food-drink.json';

const kurmanciUnits: Unit[] = [
  kurmanciU1,
  kurmanciU2,
  kurmanciU3,
  kurmanciU4,
  kurmanciU5,
] as unknown as Unit[];

const soraniUnits: Unit[] = [
  soraniU1,
  soraniU2,
  soraniU3,
  soraniU4,
  soraniU5,
] as unknown as Unit[];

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

const soraniCourse: Course = {
  id: soraniCourseMeta.id,
  dialect: 'sorani',
  level: 'A1',
  title: soraniCourseMeta.title,
  description: soraniCourseMeta.description,
  supportedScripts: ['arabic', 'hawar'],
  defaultScript: 'arabic',
  units: soraniUnits,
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
    courses: [soraniCourse],
    vocabulary: soraniVocab as unknown as Record<string, VocabItem>,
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
