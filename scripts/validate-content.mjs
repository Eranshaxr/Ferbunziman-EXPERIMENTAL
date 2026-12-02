import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dialects = ['kurmanci', 'sorani'];

let errorCount = 0;

function fail(msg) {
  console.error(`❌ ${msg}`);
  errorCount += 1;
}

// Allowed characters for fa (Persian Arabic script + digits, punctuation, Latin A1/A2/XP)
const FA_FORBIDDEN_RE = /[\u0100-\u024F]/; // No extended Latin diacritics in Arabic-script fa
// Forbidden characters for fa_hawar: no Arabic-Persian script block (U+0600-U+06FF)
const HAWAR_ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;

function checkLocalizedText(obj, ctxPath, strictAllLangs) {
  if (!obj || typeof obj !== 'object') {
    fail(`${ctxPath}: missing LocalizedText object`);
    return;
  }
  const required = strictAllLangs ? ['de', 'en', 'tr', 'fa', 'fa_hawar'] : ['de', 'en', 'tr'];
  for (const lang of required) {
    if (typeof obj[lang] !== 'string' || obj[lang].trim().length === 0) {
      fail(`${ctxPath}: missing "${lang}" translation`);
    }
  }
  if (typeof obj.fa === 'string' && FA_FORBIDDEN_RE.test(obj.fa)) {
    fail(`${ctxPath}: "fa" contains forbidden Latin diacritics: ${obj.fa}`);
  }
  if (typeof obj.fa_hawar === 'string' && HAWAR_ARABIC_RE.test(obj.fa_hawar)) {
    fail(`${ctxPath}: "fa_hawar" contains Arabic-script characters: ${obj.fa_hawar}`);
  }
}

const csvRows = [
  'dialect,unit_id,lesson_id,entry_id,entry_type,kurdish_arabic,kurdish_hawar,de,en,tr,fa,fa_hawar,review_status,audio_id,review_note,fact_check',
];

function csvCell(val) {
  const s = String(val ?? '').replace(/"/g, '""');
  return `"${s}"`;
}

for (const dialect of dialects) {
  const dir = path.join(root, 'content', dialect);
  const coursePath = path.join(dir, 'course-a1.json');
  const vocabPath = path.join(dir, 'vocab.json');

  const course = JSON.parse(fs.readFileSync(coursePath, 'utf8'));
  const vocab = JSON.parse(fs.readFileSync(vocabPath, 'utf8'));

  const seenUnitIds = new Set();
  const seenLessonIds = new Set();
  const seenExerciseIds = new Set();

  for (const [id, item] of Object.entries(vocab)) {
    if (item.dialect !== dialect) {
      fail(`${dialect}/vocab.json: ${id} has wrong dialect ${item.dialect}`);
    }
    if (!item.text?.hawar) {
      fail(`${dialect}/vocab.json: ${id} missing hawar text`);
    }
    if (dialect === 'sorani' && !item.text?.arabic) {
      fail(`sorani/vocab.json: ${id} missing arabic script`);
    }
    if (!['unverified', 'native_reviewed'].includes(item.reviewStatus)) {
      fail(`${dialect}/vocab.json: ${id} missing valid reviewStatus`);
    }
    // Strict check for new U6-U15 vocabulary
    const isNewVocab = /-(u(?:0[6-9]|1[0-9]))-/.test(id) || Number(item.unitOrder || 0) >= 6;
    if (isNewVocab) {
      checkLocalizedText(item.translations, `${dialect}/vocab.json:${id}`, true);
    }
  }

  for (const unitFile of course.unitFiles) {
    const unit = JSON.parse(fs.readFileSync(path.join(dir, 'units', unitFile), 'utf8'));
    if (seenUnitIds.has(unit.id)) {
      fail(`${dialect}/${unitFile}: duplicate unit id ${unit.id}`);
    }
    seenUnitIds.add(unit.id);

    const isNewUnit = unit.order >= 6;
    checkLocalizedText(unit.title, `${dialect}/${unitFile}.title`, isNewUnit);
    checkLocalizedText(unit.description, `${dialect}/${unitFile}.description`, isNewUnit);
    if (unit.grammarNote) {
      checkLocalizedText(unit.grammarNote.title, `${dialect}/${unitFile}.grammarNote.title`, isNewUnit);
      checkLocalizedText(unit.grammarNote.summary, `${dialect}/${unitFile}.grammarNote.summary`, isNewUnit);
    }

    if (isNewUnit && (unit.lessons.length < 2 || unit.lessons.length > 4)) {
      fail(`${dialect}/${unitFile}: new unit must have 2-4 lessons (found ${unit.lessons.length})`);
    }

    const isCultureUnit = unit.order >= 16;
    if (isCultureUnit) {
      if (unit.chapter !== 'culture') {
        fail(`${dialect}/${unitFile}: culture unit must set chapter: "culture"`);
      }
      if (!unit.cultureCard) {
        fail(`${dialect}/${unitFile}: culture unit missing cultureCard`);
      } else {
        checkLocalizedText(unit.cultureCard.title, `${dialect}/${unitFile}.cultureCard.title`, true);
        checkLocalizedText(unit.cultureCard.body, `${dialect}/${unitFile}.cultureCard.body`, true);
        csvRows.push(
          [
            dialect,
            unit.id,
            '',
            `${unit.id}-culture-card`,
            'culture_card',
            '',
            '',
            unit.cultureCard.body.de,
            unit.cultureCard.body.en,
            unit.cultureCard.body.tr,
            unit.cultureCard.body.fa ?? '',
            unit.cultureCard.body.fa_hawar ?? '',
            unit.cultureCard.reviewStatus || 'unverified',
            '',
            unit.cultureCard.factCheckNote ?? 'Culture card – review regional diversity & neutrality',
            'Quelle prüfen',
          ]
            .map(csvCell)
            .join(',')
        );
      }
      const hasReadingLesson = unit.lessons.some(
        (l) => l.readingText && Array.isArray(l.readingText.lines) && l.readingText.lines.length >= 3
      );
      if (!hasReadingLesson) {
        fail(`${dialect}/${unitFile}: culture unit missing lesson with readingText (>= 3 lines)`);
      }
    }

    const exportedUnitVocab = new Set();

    for (const lesson of unit.lessons) {
      if (seenLessonIds.has(lesson.id)) {
        fail(`${dialect}/${unitFile}: duplicate lesson id ${lesson.id}`);
      }
      seenLessonIds.add(lesson.id);

      checkLocalizedText(lesson.title, `${dialect}/${lesson.id}.title`, isNewUnit);
      checkLocalizedText(lesson.subtitle, `${dialect}/${lesson.id}.subtitle`, isNewUnit);

      if (lesson.readingText) {
        if (lesson.readingText.title) {
          checkLocalizedText(lesson.readingText.title, `${dialect}/${lesson.id}.readingText.title`, true);
        }
        lesson.readingText.lines.forEach((line, idx) => {
          if (!line.text?.hawar) {
            fail(`${dialect}/${lesson.id}.readingText.lines[${idx}] missing hawar`);
          }
          if (dialect === 'sorani' && !line.text?.arabic) {
            fail(`${dialect}/${lesson.id}.readingText.lines[${idx}] missing arabic`);
          }
          checkLocalizedText(line.translation, `${dialect}/${lesson.id}.readingText.lines[${idx}]`, true);
          csvRows.push(
            [
              dialect,
              unit.id,
              lesson.id,
              `${lesson.id}-read-${idx + 1}`,
              'reading',
              line.text.arabic ?? '',
              line.text.hawar,
              line.translation.de,
              line.translation.en,
              line.translation.tr,
              line.translation.fa ?? '',
              line.translation.fa_hawar ?? '',
              lesson.reviewStatus || 'unverified',
              '',
              'Culture reading line – native check required',
              'Quelle prüfen',
            ]
              .map(csvCell)
              .join(',')
          );
        });
      }

      if (lesson.exercises.length < 10 || lesson.exercises.length > 15) {
        fail(`${dialect}/${unitFile}/${lesson.id}: must have 10-15 exercises (found ${lesson.exercises.length})`);
      }

      for (const vid of lesson.vocabIds) {
        if (!vocab[vid]) {
          fail(`${dialect}/${unitFile}/${lesson.id}: missing vocabId ${vid}`);
        } else if (isNewUnit && !exportedUnitVocab.has(vid)) {
          exportedUnitVocab.add(vid);
          const v = vocab[vid];
          csvRows.push(
            [
              dialect,
              unit.id,
              lesson.id,
              vid,
              'vocab',
              v.text.arabic ?? '',
              v.text.hawar,
              v.translations.de,
              v.translations.en,
              v.translations.tr,
              v.translations.fa ?? '',
              v.translations.fa_hawar ?? '',
              v.reviewStatus,
              v.audio?.nativeFile ?? v.audio?.ttsFallbackText ?? '',
              v.audio?.speakerNote ?? '',
              isCultureUnit ? 'Vokabel prüfen' : '',
            ]
              .map(csvCell)
              .join(',')
          );
        }
      }

      for (const ex of lesson.exercises) {
        if (seenExerciseIds.has(ex.id)) {
          fail(`${dialect}/${lesson.id}: duplicate exercise id ${ex.id}`);
        }
        seenExerciseIds.add(ex.id);

        checkLocalizedText(ex.instruction, `${dialect}/${ex.id}.instruction`, isNewUnit);
        checkLocalizedText(ex.explanation, `${dialect}/${ex.id}.explanation`, isNewUnit);

        if ('promptText' in ex && ex.promptIsKurdish === false) {
          checkLocalizedText(ex.promptText, `${dialect}/${ex.id}.promptText`, isNewUnit);
        }

        if (ex.type === 'multiple_choice' && !ex.correctChoiceId) {
          fail(`${dialect}/${ex.id}: missing correctChoiceId`);
        }
        if (ex.type === 'word_tiles') {
          const hasK = ex.correctTokens?.hawar?.length > 0;
          const hasS = ex.correctTokens?.source?.en?.length > 0;
          if (ex.answerIsKurdish ? !hasK : !hasS) {
            fail(`${dialect}/${ex.id}: missing correctTokens`);
          }
        }
        if (ex.type === 'free_text') {
          const hasK = ex.acceptedAnswers?.hawar?.length > 0 || ex.acceptedAnswers?.arabic?.length > 0;
          const hasS = ex.acceptedAnswers?.source?.en?.length > 0;
          if (!hasK && !hasS) {
            fail(`${dialect}/${ex.id}: free_text missing acceptedAnswers`);
          }
        }
        if (ex.type === 'pair_match' && (!ex.pairs?.length)) {
          fail(`${dialect}/${ex.id}: pair_match missing pairs`);
        }

        for (const vid of ex.vocabIds) {
          if (!vocab[vid]) {
            fail(`${dialect}/${unitFile}/${lesson.id}/${ex.id}: unknown vocabId ${vid}`);
          }
        }
      }
    }
  }
}

const docsDir = path.join(root, 'docs');
if (fs.existsSync(docsDir)) {
  fs.writeFileSync(path.join(docsDir, 'review-vocabulary.csv'), csvRows.join('\n') + '\n', 'utf8');
}

if (errorCount > 0) {
  process.exit(1);
}
console.log('✅ All Kurmanci & Sorani content files passed validation.');
