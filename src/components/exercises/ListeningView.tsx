import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getTextDirection, selectKurdishText } from '../../engine/unicode';
import { playKurdishAudio } from '../../services/audioPlayer';
import { DialectId, ListeningExercise, ScriptType, SourceLanguage } from '../../types/content';
import {
  DIALECT_THEMES,
  UI_COLORS,
  getKurdishFontFamily,
  getLatinFontFamily,
} from '../../theme/dialects';

interface Props {
  exercise: ListeningExercise;
  dialect: DialectId;
  soraniScript: ScriptType;
  sourceLanguage: SourceLanguage;
  fontScale: number;
  selectedChoiceId: string | null;
  locked: boolean;
  onSelect: (choiceId: string) => void;
}

export const ListeningView: React.FC<Props> = ({
  exercise,
  dialect,
  soraniScript,
  sourceLanguage,
  fontScale,
  selectedChoiceId,
  locked,
  onSelect,
}) => {
  const { t } = useTranslation();
  const theme = DIALECT_THEMES[dialect];
  const dir = getTextDirection(dialect, soraniScript);
  const [usedFallback, setUsedFallback] = useState(exercise.audio.status === 'placeholder');

  const handlePlay = async (slow: boolean) => {
    const outcome = await playKurdishAudio(exercise.audio, { slow });
    if (outcome.mode === 'tts_emergency_fallback') {
      setUsedFallback(true);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.instruction, { fontSize: 16 * fontScale }]}>
        {exercise.instruction[sourceLanguage]}
      </Text>

      <View style={[styles.audioCard, { borderColor: theme.primaryLight, backgroundColor: theme.surfaceTint }]}>
        <View style={styles.audioButtonsRow}>
          <Pressable
            onPress={() => handlePlay(false)}
            style={[styles.playButton, { backgroundColor: theme.primary }]}
          >
            <Text style={[styles.playButtonText, { fontSize: 16 * fontScale }]}>
              🔊 {t('lesson.playAudio')}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => handlePlay(true)}
            style={[styles.slowButton, { borderColor: theme.primary }]}
          >
            <Text style={[styles.slowButtonText, { color: theme.primary, fontSize: 14 * fontScale }]}>
              🐢 {t('lesson.playSlow')}
            </Text>
          </Pressable>
        </View>

        {usedFallback && (
          <View style={styles.ttsNotice}>
            <Text style={[styles.ttsNoticeText, { fontSize: 12 * fontScale }]}>
              ⚠ {t('app.ttsFallbackNotice')}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.choicesList}>
        {exercise.choices.map((choice) => {
          const isSelected = selectedChoiceId === choice.id;
          const label = selectKurdishText(choice.text, dialect, soraniScript);
          return (
            <Pressable
              key={choice.id}
              disabled={locked}
              onPress={() => onSelect(choice.id)}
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
                    fontSize: 19 * fontScale,
                    fontFamily: getKurdishFontFamily(dialect, soraniScript, isSelected),
                    writingDirection: dir,
                    textAlign: dir === 'rtl' ? 'right' : 'left',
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
  container: { gap: 16 },
  instruction: {
    fontFamily: getLatinFontFamily(true),
    color: UI_COLORS.text,
  },
  audioCard: {
    borderWidth: 2,
    borderRadius: 18,
    padding: 18,
    gap: 12,
    alignItems: 'center',
  },
  audioButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  playButton: {
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  playButtonText: {
    fontFamily: getLatinFontFamily(true),
    color: '#FFFFFF',
  },
  slowButton: {
    borderWidth: 2,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: UI_COLORS.card,
  },
  slowButtonText: {
    fontFamily: getLatinFontFamily(true),
  },
  ttsNotice: {
    backgroundColor: UI_COLORS.warningBg,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  ttsNoticeText: {
    fontFamily: getLatinFontFamily(false),
    color: UI_COLORS.warning,
    textAlign: 'center',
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
    paddingVertical: 15,
    paddingHorizontal: 18,
  },
  choiceText: {
    color: UI_COLORS.text,
  },
});
