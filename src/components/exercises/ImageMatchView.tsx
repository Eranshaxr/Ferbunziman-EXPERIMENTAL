import { useAppStore } from '../../store/useAppStore';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getTextDirection, selectKurdishText , getLocalizedText } from '../../engine/unicode';
import { DialectId, ImageMatchExercise, ScriptType, SourceLanguage } from '../../types/content';
import { getDialectTheme, getKurdishFontFamily, getLatinFontFamily } from '../../theme/dialects';
import { useAppTheme } from '../../theme/useTheme';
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
  const persianScript = useAppStore((s) => s.persianScript ?? 'arabic');
  const { tokens } = useAppTheme();
  const theme = getDialectTheme(dialect, tokens);
  const dir = getTextDirection(dialect, soraniScript);
  const promptWord = selectKurdishText(exercise.promptText, dialect, soraniScript);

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
              fontSize: 28 * fontScale,
              fontFamily: getKurdishFontFamily(dialect, soraniScript, true),
              writingDirection: dir,
              textAlign: 'center',
              color: tokens.textPrimary,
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
                {
                  backgroundColor: isSelected ? tokens.greenContainer : tokens.surface,
                  borderColor: isSelected ? tokens.green : tokens.border,
                },
              ]}
            >
              <VocabIllustration illustrationKey={choice.illustrationKey} size={58} />
              <Text
                style={[
                  styles.tileLabel,
                  {
                    fontSize: 14 * fontScale,
                    color: isSelected ? tokens.green : tokens.textPrimary,
                  },
                ]}
              >
                {getLocalizedText(choice.label, sourceLanguage, persianScript)}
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
  },
  promptCard: {
    borderWidth: 2,
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  promptText: {
      },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  tile: {
    width: '48%',
        borderWidth: 2,
    borderBottomWidth: 4,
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
