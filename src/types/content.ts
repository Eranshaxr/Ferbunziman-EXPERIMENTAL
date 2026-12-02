/**
 * Core domain types for Ferbunziman.
 * Hierarchy: Language (Dialect) -> Course -> Unit -> Lesson -> Exercise -> Vocabulary.
 */

export type DialectId = 'kurmanci' | 'sorani';

export type ScriptType = 'hawar' | 'arabic';

export type SourceLanguage = 'de' | 'en' | 'tr' | 'fa';

export type ReviewStatus = 'unverified' | 'native_reviewed';

export type LocalizedText = {
  de: string;
  en: string;
  tr: string;
  fa?: string;
  fa_hawar?: string;
};

/**
 * Bilingual script representation for Kurdish text.
 * - Kurmanci uses Hawar (Latin, LTR).
 * - Sorani uses both Arabic-Persian (RTL) and Hawar (Latin, LTR).
 */
export interface KurdishText {
  hawar: string;
  arabic?: string;
}

/**
 * Audio placeholder structure so native-speaker recordings can be dropped in
 * without code changes. TTS is strictly flagged as an emergency fallback.
 */
export interface AudioMeta {
  status: 'placeholder' | 'recorded';
  nativeFile: string | null;
  ttsFallbackText: string;
  ttsIsEmergencyFallback: true;
  speakerNote?: string;
}

export interface VocabExample {
  text: KurdishText;
  translations: LocalizedText;
  audio: AudioMeta;
}

export interface VocabItem {
  id: string;
  dialect: DialectId;
  text: KurdishText;
  translations: LocalizedText;
  audio: AudioMeta;
  example?: VocabExample;
  illustrationKey?: string;
  partOfSpeech?: 'noun' | 'verb' | 'phrase' | 'number' | 'pronoun' | 'adjective' | 'greeting';
  reviewStatus: ReviewStatus;
  notes?: LocalizedText;
}

export type ExerciseType =
  | 'multiple_choice'
  | 'word_tiles'
  | 'free_text'
  | 'image_match'
  | 'pair_match'
  | 'listening';

export interface ExerciseChoice {
  id: string;
  text: KurdishText | LocalizedText;
  isKurdish: boolean;
  illustrationKey?: string;
  audio?: AudioMeta;
}

export interface PairMatchItem {
  id: string;
  kurdish: KurdishText;
  translation: LocalizedText;
}

export interface BaseExercise {
  id: string;
  type: ExerciseType;
  vocabIds: string[];
  /** Direction of the prompt/answer content in Kurdish */
  promptDirection?: 'source_to_kurdish' | 'kurdish_to_source' | 'audio_to_kurdish';
  instruction: LocalizedText;
  explanation: LocalizedText;
  reviewStatus: ReviewStatus;
}

export interface MultipleChoiceExercise extends BaseExercise {
  type: 'multiple_choice';
  promptText: KurdishText | LocalizedText;
  promptIsKurdish: boolean;
  audio?: AudioMeta;
  choices: ExerciseChoice[];
  correctChoiceId: string;
}

export interface WordTilesExercise extends BaseExercise {
  type: 'word_tiles';
  promptText: KurdishText | LocalizedText;
  promptIsKurdish: boolean;
  /** True when the learner builds a Kurdish sentence; false when building source-language sentence */
  answerIsKurdish: boolean;
  audio?: AudioMeta;
  correctTokens: {
    hawar?: string[];
    arabic?: string[];
    source?: Record<SourceLanguage, string[]>;
  };
  distractorTokens?: {
    hawar?: string[];
    arabic?: string[];
    source?: Record<SourceLanguage, string[]>;
  };
}

export interface FreeTextExercise extends BaseExercise {
  type: 'free_text';
  promptText: KurdishText | LocalizedText;
  promptIsKurdish: boolean;
  answerIsKurdish: boolean;
  audio?: AudioMeta;
  acceptedAnswers: {
    hawar?: string[];
    arabic?: string[];
    source?: Record<SourceLanguage, string[]>;
  };
}

export interface ImageMatchExercise extends BaseExercise {
  type: 'image_match';
  promptText: KurdishText;
  audio?: AudioMeta;
  choices: Array<{
    id: string;
    illustrationKey: string;
    label: LocalizedText;
  }>;
  correctChoiceId: string;
}

export interface PairMatchExercise extends BaseExercise {
  type: 'pair_match';
  pairs: PairMatchItem[];
}

export interface ListeningExercise extends BaseExercise {
  type: 'listening';
  audio: AudioMeta;
  transcript: KurdishText;
  choices: Array<{
    id: string;
    text: KurdishText;
    translationHint?: LocalizedText;
  }>;
  correctChoiceId: string;
}

export type Exercise =
  | MultipleChoiceExercise
  | WordTilesExercise
  | FreeTextExercise
  | ImageMatchExercise
  | PairMatchExercise
  | ListeningExercise;

export interface ReadingLine {
  text: KurdishText;
  translation: LocalizedText;
}

export interface ReadingPassage {
  title?: LocalizedText;
  lines: ReadingLine[];
}

export interface Lesson {
  id: string;
  unitId: string;
  order: number;
  title: LocalizedText;
  subtitle: LocalizedText;
  xpReward: number;
  vocabIds: string[];
  readingText?: ReadingPassage;
  exercises: Exercise[];
  reviewStatus: ReviewStatus;
}

export interface GrammarNote {
  title: LocalizedText;
  summary: LocalizedText;
  reviewStatus?: ReviewStatus;
}

export interface CultureCard {
  title: LocalizedText;
  body: LocalizedText;
  reviewStatus: ReviewStatus;
  factCheckNote?: string;
}

export interface Unit {
  id: string;
  courseId: string;
  order: number;
  chapter?: 'foundations' | 'culture';
  title: LocalizedText;
  description: LocalizedText;
  icon: string;
  grammarNote?: GrammarNote;
  cultureCard?: CultureCard;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  dialect: DialectId;
  level: 'A1' | 'A2';
  title: LocalizedText;
  description: LocalizedText;
  supportedScripts: ScriptType[];
  defaultScript: ScriptType;
  units: Unit[];
}

export interface LanguagePack {
  dialect: DialectId;
  nativeName: KurdishText;
  defaultDirection: 'ltr' | 'rtl';
  courses: Course[];
  vocabulary: Record<string, VocabItem>;
}
