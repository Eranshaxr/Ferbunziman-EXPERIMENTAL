import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  HAWAR_SPECIAL_CHARS,
  LATIN_BASE_CHARS,
  SORANI_ARABIC_SPECIAL_CHARS,
  getEffectiveScript,
  getTextDirection,
  isRtlScript,
  selectKurdishText,
} from '../../engine/unicode';
import {
  DialectId,
  FreeTextExercise,
  KurdishText,
  LocalizedText,
  ScriptType,
  SourceLanguage,
} from '../../types/content';
import {
  DIALECT_THEMES,
  UI_COLORS,
  getKurdishFontFamily,
  getLatinFontFamily,
} from '../../theme/dialects';

interface Props {
  exercise: FreeTextExercise;
  dialect: DialectId;
  soraniScript: ScriptType;
  sourceLanguage: SourceLanguage;
  fontScale: number;
  value: string;
  locked: boolean;
  onChangeText: (next: string) => void;
}

export const FreeTextView: React.FC<Props> = ({
  exercise,
  dialect,
  soraniScript,
  sourceLanguage,
  fontScale,
  value,
  locked,
  onChangeText,
}) => {
  const { t } = useTranslation();
  const theme = DIALECT_THEMES[dialect];
  const effectiveScript = getEffectiveScript(dialect, soraniScript);
  const promptDir = getTextDirection(dialect, soraniScript);
  const inputIsRtl = exercise.answerIsKurdish && isRtlScript(dialect, effectiveScript);

  const promptDisplay = exercise.promptIsKurdish
    ? selectKurdishText(exercise.promptText as KurdishText, dialect, soraniScript)
    : (exercise.promptText as LocalizedText)[sourceLanguage];

  const specialChars = exercise.answerIsKurdish
    ? inputIsRtl
      ? SORANI_ARABIC_SPECIAL_CHARS
      : HAWAR_SPECIAL_CHARS
    : [];

  // For Hawar script (Kurmanci + Sorani Hawar), we show the full Latin a–z row
  // so learners can type without the system keyboard.
  const showLatinBaseRow = exercise.answerIsKurdish && !inputIsRtl;

  return (
    <View style={styles.container}>
      <Text style={[styles.instruction, { fontSize: 16 * fontScale }]}>
        {exercise.instruction[sourceLanguage]}
      </Text>

      <View style={[styles.promptCard, { borderColor: theme.primaryLight, backgroundColor: theme.surfaceTint }]}>
        <Text
          style={[
            styles.promptText,
            {
              fontSize: (exercise.promptIsKurdish ? 26 : 21) * fontScale,
              fontFamily: exercise.promptIsKurdish
                ? getKurdishFontFamily(dialect, soraniScript, true)
                : getLatinFontFamily(true),
              writingDirection: exercise.promptIsKurdish ? promptDir : 'ltr',
              textAlign: 'center',
            },
          ]}
        >
          {promptDisplay}
        </Text>
      </View>

      <TextInput
        editable={!locked}
        value={value}
        onChangeText={onChangeText}
        placeholder={t('lesson.typePlaceholder')}
        placeholderTextColor={UI_COLORS.textMuted}
        autoCapitalize="none"
        autoCorrect={false}
        style={[
          styles.input,
          {
            fontSize: 19 * fontScale,
            fontFamily: exercise.answerIsKurdish
              ? getKurdishFontFamily(dialect, soraniScript, false)
              : getLatinFontFamily(false),
            writingDirection: inputIsRtl ? 'rtl' : 'ltr',
            textAlign: inputIsRtl ? 'right' : 'left',
            borderColor: value.trim() ? theme.primary : UI_COLORS.borderStrong,
          },
        ]}
      />

      {/* ── Latin base row (a–z): shown for all Hawar input ── */}
      {showLatinBaseRow && (
        <View style={styles.specialBar}>
          {/* First sub-row: a–m */}
          <View style={styles.keyRow}>
            {(LATIN_BASE_CHARS.slice(0, 13) as readonly string[]).map((ch) => (
              <Pressable
                key={ch}
                disabled={locked}
                onPress={() => onChangeText(`${value}${ch}`)}
                style={[styles.charButton, styles.charButtonSmall]}
                accessibilityLabel={`Insert ${ch}`}
              >
                <Text style={[styles.charButtonText, { fontSize: 15 * fontScale }]}>{ch}</Text>
              </Pressable>
            ))}
          </View>
          {/* Second sub-row: n–z */}
          <View style={styles.keyRow}>
            {(LATIN_BASE_CHARS.slice(13) as readonly string[]).map((ch) => (
              <Pressable
                key={ch}
                disabled={locked}
                onPress={() => onChangeText(`${value}${ch}`)}
                style={[styles.charButton, styles.charButtonSmall]}
                accessibilityLabel={`Insert ${ch}`}
              >
                <Text style={[styles.charButtonText, { fontSize: 15 * fontScale }]}>{ch}</Text>
              </Pressable>
            ))}
            {/* Space key */}
            <Pressable
              disabled={locked}
              onPress={() => onChangeText(`${value} `)}
              style={[styles.charButton, styles.spaceKey]}
              accessibilityLabel="Insert space"
            >
              <Text style={[styles.charButtonText, { fontSize: 13 * fontScale }]}>␣</Text>
            </Pressable>
            {/* Backspace key */}
            <Pressable
              disabled={locked}
              onPress={() => onChangeText(value.slice(0, -1))}
              style={[styles.charButton, styles.charButtonSmall]}
              accessibilityLabel="Backspace"
            >
              <Text style={[styles.charButtonText, { fontSize: 15 * fontScale }]}>⌫</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* ── Special character bar: Hawar diacritics or Sorani Arabic chars ── */}
      {specialChars.length > 0 && (
        <View
          style={[
            styles.specialBar,
            { flexDirection: inputIsRtl ? 'row-reverse' : 'row' },
          ]}
        >
          {specialChars.map((ch) => (
            <Pressable
              key={ch}
              disabled={locked}
              onPress={() => onChangeText(`${value}${ch}`)}
              style={styles.charButton}
              accessibilityLabel={`Insert ${ch}`}
            >
              <Text
                style={[
                  styles.charButtonText,
                  {
                    fontFamily: getKurdishFontFamily(dialect, soraniScript, true),
                    fontSize: 17 * fontScale,
                  },
                ]}
              >
                {ch}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 16 },
  instruction: {
    fontFamily: getLatinFontFamily(true),
    color: UI_COLORS.text,
  },
  promptCard: {
    borderWidth: 2,
    borderRadius: 18,
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  promptText: {
    color: UI_COLORS.text,
  },
  input: {
    backgroundColor: UI_COLORS.card,
    borderWidth: 2,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: UI_COLORS.text,
    minHeight: 58,
  },
  specialBar: {
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  keyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    justifyContent: 'center',
    width: '100%',
  },
  charButton: {
    backgroundColor: UI_COLORS.card,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    borderColor: UI_COLORS.borderStrong,
    borderRadius: 10,
    minWidth: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  charButtonSmall: {
    minWidth: 32,
    height: 36,
    paddingHorizontal: 4,
    borderRadius: 8,
  },
  spaceKey: {
    minWidth: 56,
    height: 36,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  charButtonText: {
    color: UI_COLORS.text,
  },
});
