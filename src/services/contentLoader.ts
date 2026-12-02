import { Course, DialectId, LanguagePack, Unit, VocabItem } from '../types/content';

import kurmanciCourseMeta from '../../content/kurmanci/course-a1.json';
import kurmanciVocab from '../../content/kurmanci/vocab.json';
import kurmanciU1 from '../../content/kurmanci/units/unit-01-greetings.json';
import kurmanciU2 from '../../content/kurmanci/units/unit-02-introductions.json';
import kurmanciU3 from '../../content/kurmanci/units/unit-03-numbers.json';
import kurmanciU4 from '../../content/kurmanci/units/unit-04-family.json';
import kurmanciU5 from '../../content/kurmanci/units/unit-05-food-drink.json';
import kurmanciU6 from '../../content/kurmanci/units/unit-06-days-months.json';
import kurmanciU7 from '../../content/kurmanci/units/unit-07-time-routine.json';
import kurmanciU8 from '../../content/kurmanci/units/unit-08-numbers-prices.json';
import kurmanciU9 from '../../content/kurmanci/units/unit-09-shopping-market.json';
import kurmanciU10 from '../../content/kurmanci/units/unit-10-colors-clothing.json';
import kurmanciU11 from '../../content/kurmanci/units/unit-11-body-health.json';
import kurmanciU12 from '../../content/kurmanci/units/unit-12-weather-seasons.json';
import kurmanciU13 from '../../content/kurmanci/units/unit-13-city-directions.json';
import kurmanciU14 from '../../content/kurmanci/units/unit-14-travel-transport.json';
import kurmanciU15 from '../../content/kurmanci/units/unit-15-jobs-hobbies.json';
import kurmanciU16 from '../../content/kurmanci/units/unit-16-newroz.json';
import kurmanciU17 from '../../content/kurmanci/units/unit-17-traditional-clothing.json';
import kurmanciU18 from '../../content/kurmanci/units/unit-18-hospitality-feast.json';
import kurmanciU19 from '../../content/kurmanci/units/unit-19-music-dance-stories.json';
import kurmanciU20 from '../../content/kurmanci/units/unit-20-weddings-festivals.json';

import soraniCourseMeta from '../../content/sorani/course-a1.json';
import soraniVocab from '../../content/sorani/vocab.json';
import soraniU1 from '../../content/sorani/units/unit-01-greetings.json';
import soraniU2 from '../../content/sorani/units/unit-02-introductions.json';
import soraniU3 from '../../content/sorani/units/unit-03-numbers.json';
import soraniU4 from '../../content/sorani/units/unit-04-family.json';
import soraniU5 from '../../content/sorani/units/unit-05-food-drink.json';
import soraniU6 from '../../content/sorani/units/unit-06-days-months.json';
import soraniU7 from '../../content/sorani/units/unit-07-time-routine.json';
import soraniU8 from '../../content/sorani/units/unit-08-numbers-prices.json';
import soraniU9 from '../../content/sorani/units/unit-09-shopping-market.json';
import soraniU10 from '../../content/sorani/units/unit-10-colors-clothing.json';
import soraniU11 from '../../content/sorani/units/unit-11-body-health.json';
import soraniU12 from '../../content/sorani/units/unit-12-weather-seasons.json';
import soraniU13 from '../../content/sorani/units/unit-13-city-directions.json';
import soraniU14 from '../../content/sorani/units/unit-14-travel-transport.json';
import soraniU15 from '../../content/sorani/units/unit-15-jobs-hobbies.json';
import soraniU16 from '../../content/sorani/units/unit-16-newroz.json';
import soraniU17 from '../../content/sorani/units/unit-17-traditional-clothing.json';
import soraniU18 from '../../content/sorani/units/unit-18-hospitality-feast.json';
import soraniU19 from '../../content/sorani/units/unit-19-music-dance-stories.json';
import soraniU20 from '../../content/sorani/units/unit-20-weddings-festivals.json';

const kurmanciUnits: Unit[] = [
  kurmanciU1,
  kurmanciU2,
  kurmanciU3,
  kurmanciU4,
  kurmanciU5,
  kurmanciU6,
  kurmanciU7,
  kurmanciU8,
  kurmanciU9,
  kurmanciU10,
  kurmanciU11,
  kurmanciU12,
  kurmanciU13,
  kurmanciU14,
  kurmanciU15,
  kurmanciU16,
  kurmanciU17,
  kurmanciU18,
  kurmanciU19,
  kurmanciU20,
] as unknown as Unit[];

const soraniUnits: Unit[] = [
  soraniU1,
  soraniU2,
  soraniU3,
  soraniU4,
  soraniU5,
  soraniU6,
  soraniU7,
  soraniU8,
  soraniU9,
  soraniU10,
  soraniU11,
  soraniU12,
  soraniU13,
  soraniU14,
  soraniU15,
  soraniU16,
  soraniU17,
  soraniU18,
  soraniU19,
  soraniU20,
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
