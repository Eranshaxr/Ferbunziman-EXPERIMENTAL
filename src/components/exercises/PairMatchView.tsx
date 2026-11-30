import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getTextDirection, selectKurdishText } from '../../engine/unicode';
import { DialectId, PairMatchExercise, ScriptType, SourceLanguage } from '../../types/content';
import {
  DIALECT_THEMES,
  UI_COLORS,
  getKurdishFontFamily,
  getLatinFontFamily,
} from '../../theme/dialects';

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
  const { t } = useTranslation();
  const theme = DIALECT_THEMES[dialect];
  const kurdishDir = getTextDirection(dialect, soraniScript);

  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [wrongFlash, setWrongFlash] = useState(false);

  const rightColumn = useMemo(() => {
    return [...exercise.pairs].sort((a, b) =>
      a.translation[sourceLanguage].localeCompare(b.translation[sourceLanguage])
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
      <Text style={[styles.instruction, { fontSize: 16 * fontScale }]}>
        {exercise.instruction[sourceLanguage]}
      </Text>
      <Text style={[styles.hint, { fontSize: 13 * fontScale }]}>{t('lesson.pairsLeft')}</Text>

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
                  selected && { borderColor: theme.primary, backgroundColor: theme.surfaceTint },
                  matched && styles.cardMatched,
                  wrongFlash && selected && { borderColor: UI_COLORS.error },
                ]}
              >
                <Text
                  style={[
                    styles.cardText,
                    {
                      fontFamily: getKurdishFontFamily(dialect, soraniScript, true),
                      fontSize: 17 * fontScale,
                      writingDirection: kurdishDir,
                      color: matched ? UI_COLORS.success : UI_COLORS.text,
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
                  matched && styles.cardMatched,
                ]}
              >
                <Text
                  style={[
                    styles.cardText,
                    {
                      fontFamily: getLatinFontFamily(true),
                      fontSize: 15 * fontScale,
                      color: matched ? UI_COLORS.success : UI_COLORS.text,
                    },
                  ]}
                >
                  {pair.translation[sourceLanguage]}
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
    color: UI_COLORS.text,
  },
  hint: {
    fontFamily: getLatinFontFamily(false),
    color: UI_COLORS.textMuted,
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
    backgroundColor: UI_COLORS.card,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: UI_COLORS.border,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  cardMatched: {
    backgroundColor: '#F0FDF4',
    borderColor: UI_COLORS.success,
    opacity: 0.72,
  },
  cardText: {
    textAlign: 'center',
  },
});
