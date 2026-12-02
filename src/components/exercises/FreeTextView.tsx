import { useAppStore } from '../../store/useAppStore';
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
  selectKurdishText, getLocalizedText } from '../../engine/unicode';
import {
  DialectId,
  FreeTextExercise,
  KurdishText,
  LocalizedText,
  ScriptType,
  SourceLanguage,
} from '../../types/content';
import { getDialectTheme, getKurdishFontFamily, getLatinFontFamily } from '../../theme/dialects';
import { useAppTheme } from '../../theme/useTheme';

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
  const persianScript = useAppStore((s) => s.persianScript ?? 'arabic');
  const { t } = useTranslation();
  const { tokens } = useAppTheme();
  const theme = getDialectTheme(dialect, tokens);
  const [focused, setFocused] = React.useState(false);
  const effectiveScript = getEffectiveScript(dialect, soraniScript);
  const promptDir = getTextDirection(dialect, soraniScript);
  const inputIsRtl = exercise.answerIsKurdish && isRtlScript(dialect, effectiveScript);

  const promptDisplay = exercise.promptIsKurdish
    ? selectKurdishText(exercise.promptText as KurdishText, dialect, soraniScript)
    : getLocalizedText(exercise.promptText as LocalizedText, sourceLanguage, persianScript);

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
      <Text style={[styles.instruction, { color: tokens.textPrimary, fontSize: 16 * fontScale }]}>
        {getLocalizedText(exercise.instruction, sourceLanguage, persianScript)}
      </Text>

      <View style={[styles.promptCard, { borderColor: tokens.border, backgroundColor: tokens.surface }]}>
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
              color: tokens.textPrimary,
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
        placeholderTextColor={tokens.textDisabled}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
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
            backgroundColor: tokens.surface,
            color: tokens.textPrimary,
            borderColor: focused || value.trim() ? tokens.green : tokens.border,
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
                style={[styles.charButton, styles.charButtonSmall, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
                accessibilityLabel={`Insert ${ch}`}
              >
                <Text style={[styles.charButtonText, { color: tokens.textPrimary, fontSize: 15 * fontScale }]}>{ch}</Text>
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
                style={[styles.charButton, styles.charButtonSmall, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
                accessibilityLabel={`Insert ${ch}`}
              >
                <Text style={[styles.charButtonText, { color: tokens.textPrimary, fontSize: 15 * fontScale }]}>{ch}</Text>
              </Pressable>
            ))}
            {/* Space key */}
            <Pressable
              disabled={locked}
              onPress={() => onChangeText(`${value} `)}
              style={[styles.charButton, styles.spaceKey, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
              accessibilityLabel="Insert space"
            >
              <Text style={[styles.charButtonText, { color: tokens.textPrimary, fontSize: 13 * fontScale }]}>␣</Text>
            </Pressable>
            {/* Backspace key */}
            <Pressable
              disabled={locked}
              onPress={() => onChangeText(value.slice(0, -1))}
              style={[styles.charButton, styles.charButtonSmall, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
              accessibilityLabel="Backspace"
            >
              <Text style={[styles.charButtonText, { color: tokens.textPrimary, fontSize: 15 * fontScale }]}>⌫</Text>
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
              style={[styles.charButton, { backgroundColor: tokens.surface, borderColor: tokens.border }]}
              accessibilityLabel={`Insert ${ch}`}
            >
              <Text
                style={[
                  styles.charButtonText,
                  {
                    fontFamily: getKurdishFontFamily(dialect, soraniScript, true),
                    color: tokens.textPrimary,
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
    fontFamily: getLatinFontFamily(true),  },
  promptCard: {
    borderWidth: 2,
    borderRadius: 18,
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  promptText: {
      },
  input: {
        borderWidth: 2,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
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
        borderWidth: 1.5,
    borderBottomWidth: 3,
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
      },
});
