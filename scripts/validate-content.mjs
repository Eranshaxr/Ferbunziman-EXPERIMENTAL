import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dialects = ['kurmanci', 'sorani'];

let errorCount = 0;

function fail(msg) {
  console.error(`❌ ${msg}`);
  errorCount += 1;
}

for (const dialect of dialects) {
  const dir = path.join(root, 'content', dialect);
  const coursePath = path.join(dir, 'course-a1.json');
  const vocabPath = path.join(dir, 'vocab.json');

  const course = JSON.parse(fs.readFileSync(coursePath, 'utf8'));
  const vocab = JSON.parse(fs.readFileSync(vocabPath, 'utf8'));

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
  }

  for (const unitFile of course.unitFiles) {
    const unit = JSON.parse(fs.readFileSync(path.join(dir, 'units', unitFile), 'utf8'));
    for (const lesson of unit.lessons) {
      if (lesson.exercises.length < 10) {
        fail(`${dialect}/${unitFile}/${lesson.id}: fewer than 10 exercises`);
      }
      for (const vid of lesson.vocabIds) {
        if (!vocab[vid]) {
          fail(`${dialect}/${unitFile}/${lesson.id}: missing vocabId ${vid}`);
        }
      }
      for (const ex of lesson.exercises) {
        for (const vid of ex.vocabIds) {
          if (!vocab[vid]) {
            fail(`${dialect}/${unitFile}/${lesson.id}/${ex.id}: unknown vocabId ${vid}`);
          }
        }
      }
    }
  }
}

if (errorCount > 0) {
  process.exit(1);
}
console.log('✅ All Kurmanci & Sorani content files passed validation.');
