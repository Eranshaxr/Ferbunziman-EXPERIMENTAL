import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getTextDirection, selectKurdishText } from '../../engine/unicode';
import {
  DialectId,
  KurdishText,
  LocalizedText,
  MultipleChoiceExercise,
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
  const theme = DIALECT_THEMES[dialect];
  const kurdishDir = getTextDirection(dialect, soraniScript);

  const promptDisplay = exercise.promptIsKurdish
    ? selectKurdishText(exercise.promptText as KurdishText, dialect, soraniScript)
    : (exercise.promptText as LocalizedText)[sourceLanguage];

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
              fontSize: (exercise.promptIsKurdish ? 28 : 22) * fontScale,
              fontFamily: exercise.promptIsKurdish
                ? getKurdishFontFamily(dialect, soraniScript, true)
                : getLatinFontFamily(true),
              writingDirection: exercise.promptIsKurdish ? kurdishDir : 'ltr',
              textAlign: 'center',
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
            : (choice.text as LocalizedText)[sourceLanguage];

          return (
            <Pressable
              key={choice.id}
              disabled={locked}
              onPress={() => onSelect(choice.id)}
              accessibilityRole="button"
              style={[
                styles.choiceButton,
                isSelected && {
                  borderColor: theme.primary,
                  backgroundColor: theme.surfaceTint,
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
                    color: isSelected ? theme.primaryDark : UI_COLORS.text,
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
    fontFamily: getLatinFontFamily(true),
    color: UI_COLORS.text,
  },
  promptCard: {
    borderWidth: 2,
    borderRadius: 18,
    paddingVertical: 22,
    paddingHorizontal: 18,
  },
  promptText: {
    color: UI_COLORS.text,
  },
  choicesList: {
    gap: 12,
  },
  choiceButton: {
    backgroundColor: UI_COLORS.card,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: UI_COLORS.border,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  choiceText: {
    color: UI_COLORS.text,
  },
});
