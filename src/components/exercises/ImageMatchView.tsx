import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getTextDirection, selectKurdishText } from '../../engine/unicode';
import { DialectId, ImageMatchExercise, ScriptType, SourceLanguage } from '../../types/content';
import {
  DIALECT_THEMES,
  UI_COLORS,
  getKurdishFontFamily,
  getLatinFontFamily,
} from '../../theme/dialects';
import { VocabIllustration } from '../ui/VocabIllustration';

interface Props {
  exercise: ImageMatchExercise;
  dialect: DialectId;
  soraniScript: ScriptType;
  sourceLanguage: SourceLanguage;
  fontScale: number;
  selectedChoiceId: string | null;
  locked: boolean;
  onSelect: (choiceId: string) => void;
}

export const ImageMatchView: React.FC<Props> = ({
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
  const dir = getTextDirection(dialect, soraniScript);
  const promptWord = selectKurdishText(exercise.promptText, dialect, soraniScript);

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
              fontSize: 28 * fontScale,
              fontFamily: getKurdishFontFamily(dialect, soraniScript, true),
              writingDirection: dir,
              textAlign: 'center',
            },
          ]}
        >
          {promptWord}
        </Text>
      </View>

      <View style={styles.grid}>
        {exercise.choices.map((choice) => {
          const isSelected = selectedChoiceId === choice.id;
          return (
            <Pressable
              key={choice.id}
              disabled={locked}
              onPress={() => onSelect(choice.id)}
              style={[
                styles.tile,
                isSelected && {
                  borderColor: theme.primary,
                  backgroundColor: theme.surfaceTint,
                },
              ]}
            >
              <VocabIllustration illustrationKey={choice.illustrationKey} size={58} />
              <Text
                style={[
                  styles.tileLabel,
                  {
                    fontSize: 14 * fontScale,
                    color: isSelected ? theme.primaryDark : UI_COLORS.text,
                  },
                ]}
              >
                {choice.label[sourceLanguage]}
              </Text>
            </Pressable>
          );
        })}
      </View>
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
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  promptText: {
    color: UI_COLORS.text,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  tile: {
    width: '48%',
    backgroundColor: UI_COLORS.card,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: UI_COLORS.border,
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 10,
  },
  tileLabel: {
    fontFamily: getLatinFontFamily(true),
    textAlign: 'center',
  },
});
