import { useAppStore } from '../../store/useAppStore';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getTextDirection, selectKurdishText , getLocalizedText } from '../../engine/unicode';
import {
  DialectId,
  KurdishText,
  LocalizedText,
  MultipleChoiceExercise,
  ScriptType,
  SourceLanguage,
} from '../../types/content';
import { getDialectTheme, getKurdishFontFamily, getLatinFontFamily } from '../../theme/dialects';
import { useAppTheme } from '../../theme/useTheme';

interface Props {
  exercise: MultipleChoiceExercise;
  dialect: DialectId;
  soraniScript: ScriptType;
  sourceLanguage: SourceLanguage;
  fontScale: number;
  selectedChoiceId: string | null;
  locked: boolean;
  onSelect: (choiceId: string) => void;
}

export const MultipleChoiceView: React.FC<Props> = ({
  exercise,
  dialect,
  soraniScript,
  sourceLanguage,
  fontScale,
  selectedChoiceId,
  locked,
  onSelect,
}) => {
  const persianScript = useAppStore((s) => s.persianScript ?? 'arabic');
  const { tokens } = useAppTheme();
  const theme = getDialectTheme(dialect, tokens);
  const kurdishDir = getTextDirection(dialect, soraniScript);

  const promptDisplay = exercise.promptIsKurdish
    ? selectKurdishText(exercise.promptText as KurdishText, dialect, soraniScript)
    : getLocalizedText(exercise.promptText as LocalizedText, sourceLanguage, persianScript);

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
              fontSize: (exercise.promptIsKurdish ? 28 : 22) * fontScale,
              fontFamily: exercise.promptIsKurdish
                ? getKurdishFontFamily(dialect, soraniScript, true)
                : getLatinFontFamily(true),
              writingDirection: exercise.promptIsKurdish ? kurdishDir : 'ltr',
              textAlign: 'center',
              color: tokens.textPrimary,
            },
          ]}
        >
          {promptDisplay}
        </Text>
      </View>

      <View style={styles.choicesList}>
        {exercise.choices.map((choice) => {
          const isSelected = selectedChoiceId === choice.id;
          const label = choice.isKurdish
            ? selectKurdishText(choice.text as KurdishText, dialect, soraniScript)
            : getLocalizedText(choice.text as LocalizedText, sourceLanguage, persianScript);

          return (
            <Pressable
              key={choice.id}
              disabled={locked}
              onPress={() => onSelect(choice.id)}
              accessibilityRole="button"
              style={[
                styles.choiceButton,
                {
                  backgroundColor: isSelected ? tokens.greenContainer : tokens.surface,
                  borderColor: isSelected ? tokens.green : tokens.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.choiceText,
                  {
                    fontSize: 18 * fontScale,
                    fontFamily: choice.isKurdish
                      ? getKurdishFontFamily(dialect, soraniScript, isSelected)
                      : getLatinFontFamily(isSelected),
                    writingDirection: choice.isKurdish ? kurdishDir : 'ltr',
                    textAlign: choice.isKurdish && kurdishDir === 'rtl' ? 'right' : 'left',
                    color: isSelected ? tokens.green : tokens.textPrimary,
                  },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 18 },
  instruction: {
    fontFamily: getLatinFontFamily(true),  },
  promptCard: {
    borderWidth: 2,
    borderRadius: 18,
    paddingVertical: 22,
    paddingHorizontal: 18,
  },
  promptText: {
      },
  choicesList: {
    gap: 12,
  },
  choiceButton: {
        borderWidth: 2,
    borderBottomWidth: 4,
        borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  choiceText: {
      },
});
