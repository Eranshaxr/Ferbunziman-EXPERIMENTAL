import { useAppStore } from '../../store/useAppStore';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getTextDirection, selectKurdishText , getLocalizedText } from '../../engine/unicode';
import { DialectId, PairMatchExercise, ScriptType, SourceLanguage } from '../../types/content';
import { getDialectTheme, getKurdishFontFamily, getLatinFontFamily } from '../../theme/dialects';
import { useAppTheme } from '../../theme/useTheme';

interface Props {
  exercise: PairMatchExercise;
  dialect: DialectId;
  soraniScript: ScriptType;
  sourceLanguage: SourceLanguage;
  fontScale: number;
  matchedPairs: Array<{ leftId: string; rightId: string }>;
  locked: boolean;
  onChangePairs: (pairs: Array<{ leftId: string; rightId: string }>) => void;
}

export const PairMatchView: React.FC<Props> = ({
  exercise,
  dialect,
  soraniScript,
  sourceLanguage,
  fontScale,
  matchedPairs,
  locked,
  onChangePairs,
}) => {
  const persianScript = useAppStore((s) => s.persianScript ?? 'arabic');
  const { t } = useTranslation();
  const { tokens } = useAppTheme();
  const theme = getDialectTheme(dialect, tokens);
  const kurdishDir = getTextDirection(dialect, soraniScript);

  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [wrongFlash, setWrongFlash] = useState(false);

  const rightColumn = useMemo(() => {
    return [...exercise.pairs].sort((a, b) =>
      getLocalizedText(a.translation, sourceLanguage, persianScript).localeCompare(
        getLocalizedText(b.translation, sourceLanguage, persianScript)
      )
    );
  }, [exercise, sourceLanguage]);

  const matchedIds = new Set(matchedPairs.map((p) => p.leftId));

  const handleRightTap = (rightId: string) => {
    if (locked || !selectedLeftId || matchedIds.has(rightId)) return;

    if (selectedLeftId === rightId) {
      const next = [...matchedPairs, { leftId: selectedLeftId, rightId }];
      onChangePairs(next);
      setSelectedLeftId(null);
    } else {
      setWrongFlash(true);
      setTimeout(() => setWrongFlash(false), 380);
      setSelectedLeftId(null);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.instruction, { color: tokens.textPrimary, fontSize: 16 * fontScale }]}>
        {getLocalizedText(exercise.instruction, sourceLanguage, persianScript)}
      </Text>
      <Text style={[styles.hint, { color: tokens.textSecondary, fontSize: 13 * fontScale }]}>{t('lesson.pairsLeft')}</Text>

      <View style={styles.columns}>
        {/* Kurdish column */}
        <View style={styles.col}>
          {exercise.pairs.map((pair) => {
            const matched = matchedIds.has(pair.id);
            const selected = selectedLeftId === pair.id;
            const kLabel = selectKurdishText(pair.kurdish, dialect, soraniScript);

            return (
              <Pressable
                key={pair.id}
                disabled={locked || matched}
                onPress={() => setSelectedLeftId(pair.id)}
                style={[
                  styles.card,
                  {
                  backgroundColor: matched ? tokens.greenContainer : selected ? tokens.greenContainer : tokens.surface,
                  borderColor: wrongFlash && selected ? tokens.red : matched || selected ? tokens.green : tokens.border,
                  opacity: matched ? 0.72 : 1,
                },
                  
                  
                ]}
              >
                <Text
                  style={[
                    styles.cardText,
                    {
                      fontFamily: getKurdishFontFamily(dialect, soraniScript, true),
                      fontSize: 17 * fontScale,
                      writingDirection: kurdishDir,
                      color: matched ? tokens.green : tokens.textPrimary,
                    },
                  ]}
                >
                  {kLabel}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Source-language column */}
        <View style={styles.col}>
          {rightColumn.map((pair) => {
            const matched = matchedIds.has(pair.id);
            return (
              <Pressable
                key={pair.id}
                disabled={locked || matched || !selectedLeftId}
                onPress={() => handleRightTap(pair.id)}
                style={[
                  styles.card,
                  { backgroundColor: matched ? tokens.greenContainer : tokens.surface, borderColor: matched ? tokens.green : tokens.border, opacity: matched ? 0.72 : 1 },
                ]}
              >
                <Text
                  style={[
                    styles.cardText,
                    {
                      fontFamily: getLatinFontFamily(true),
                      fontSize: 15 * fontScale,
                      color: matched ? tokens.green : tokens.textPrimary,
                    },
                  ]}
                >
                  {getLocalizedText(pair.translation, sourceLanguage, persianScript)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 14 },
  instruction: {
    fontFamily: getLatinFontFamily(true),
  },
  hint: {
    fontFamily: getLatinFontFamily(false),
      },
  columns: {
    flexDirection: 'row',
    gap: 12,
  },
  col: {
    flex: 1,
    gap: 10,
  },
  card: {
        borderWidth: 2,
    borderBottomWidth: 4,
        borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  cardMatched: {
            opacity: 0.72,
  },
  cardText: {
    textAlign: 'center',
  },
});
