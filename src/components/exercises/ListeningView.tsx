import { useAppStore } from '../../store/useAppStore';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getTextDirection, selectKurdishText , getLocalizedText } from '../../engine/unicode';
import { playKurdishAudio } from '../../services/audioPlayer';
import { DialectId, ListeningExercise, ScriptType, SourceLanguage } from '../../types/content';
import { getDialectTheme, getKurdishFontFamily, getLatinFontFamily } from '../../theme/dialects';
import { useAppTheme } from '../../theme/useTheme';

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
  const persianScript = useAppStore((s) => s.persianScript ?? 'arabic');
  const { t } = useTranslation();
  const { tokens } = useAppTheme();
  const theme = getDialectTheme(dialect, tokens);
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
      <Text style={[styles.instruction, { color: tokens.textPrimary, fontSize: 16 * fontScale }]}>
        {getLocalizedText(exercise.instruction, sourceLanguage, persianScript)}
      </Text>

      <View style={[styles.audioCard, { borderColor: tokens.border, backgroundColor: tokens.surface }]}>
        <View style={styles.audioButtonsRow}>
          <Pressable
            onPress={() => handlePlay(false)}
            style={[styles.playButton, { backgroundColor: theme.primary }]}
          >
            <Text style={[styles.playButtonText, { color: tokens.onGreen, fontSize: 16 * fontScale }]}>
              🔊 {t('lesson.playAudio')}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => handlePlay(true)}
            style={[styles.slowButton, { borderColor: tokens.border, backgroundColor: tokens.surfaceElevated }]}
          >
            <Text style={[styles.slowButtonText, { color: theme.primary, fontSize: 14 * fontScale }]}>
              🐢 {t('lesson.playSlow')}
            </Text>
          </Pressable>
        </View>

        {usedFallback && (
          <View style={[styles.ttsNotice, { backgroundColor: tokens.goldContainer }]}>
            <Text style={[styles.ttsNoticeText, { color: tokens.gold, fontSize: 12 * fontScale }]}>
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
                    fontSize: 19 * fontScale,
                    fontFamily: getKurdishFontFamily(dialect, soraniScript, isSelected),
                    writingDirection: dir,
                    textAlign: dir === 'rtl' ? 'right' : 'left',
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
  container: { gap: 16 },
  instruction: {
    fontFamily: getLatinFontFamily(true),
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
      },
  slowButton: {
    borderWidth: 2,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
      },
  slowButtonText: {
    fontFamily: getLatinFontFamily(true),
  },
  ttsNotice: {
        borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  ttsNoticeText: {
    fontFamily: getLatinFontFamily(false),
        textAlign: 'center',
  },
  choicesList: {
    gap: 12,
  },
  choiceButton: {
        borderWidth: 2,
    borderBottomWidth: 4,
        borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 18,
  },
  choiceText: {
      },
});
