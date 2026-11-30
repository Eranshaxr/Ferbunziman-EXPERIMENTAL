import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getEffectiveScript, getTextDirection, isRtlScript, selectKurdishText } from '../../engine/unicode';
import {
  DialectId,
  KurdishText,
  LocalizedText,
  ScriptType,
  SourceLanguage,
  WordTilesExercise,
} from '../../types/content';
import {
  DIALECT_THEMES,
  UI_COLORS,
  getKurdishFontFamily,
  getLatinFontFamily,
} from '../../theme/dialects';

export interface IndexedTile {
  id: string;
  word: string;
}

interface Props {
  exercise: WordTilesExercise;
  dialect: DialectId;
  soraniScript: ScriptType;
  sourceLanguage: SourceLanguage;
  fontScale: number;
  selectedTileIds: string[];
  locked: boolean;
  onChangeSelection: (nextIds: string[], nextTokens: string[]) => void;
}

export const WordTilesView: React.FC<Props> = ({
  exercise,
  dialect,
  soraniScript,
  sourceLanguage,
  fontScale,
  selectedTileIds,
  locked,
  onChangeSelection,
}) => {
  const { t } = useTranslation();
  const theme = DIALECT_THEMES[dialect];
  const effectiveScript = getEffectiveScript(dialect, soraniScript);
  const promptDir = getTextDirection(dialect, soraniScript);
  const answerIsRtl = exercise.answerIsKurdish && isRtlScript(dialect, effectiveScript);

  const promptDisplay = exercise.promptIsKurdish
    ? selectKurdishText(exercise.promptText as KurdishText, dialect, soraniScript)
    : (exercise.promptText as LocalizedText)[sourceLanguage];

  const allTiles = useMemo<IndexedTile[]>(() => {
    let correct: string[] = [];
    let distractors: string[] = [];

    if (exercise.answerIsKurdish) {
      correct =
        effectiveScript === 'arabic' && exercise.correctTokens.arabic
          ? exercise.correctTokens.arabic
          : exercise.correctTokens.hawar ?? [];
      distractors =
        effectiveScript === 'arabic' && exercise.distractorTokens?.arabic
          ? exercise.distractorTokens.arabic
          : exercise.distractorTokens?.hawar ?? [];
    } else {
      correct = exercise.correctTokens.source?.[sourceLanguage] ?? [];
      distractors = exercise.distractorTokens?.source?.[sourceLanguage] ?? [];
    }

    const combined = [...correct, ...distractors].map((word, index) => ({
      id: `${exercise.id}-tile-${index}`,
      word,
    }));

    // Deterministic shuffle per exercise ID so tiles don't jump on re-render
    return combined.sort((a, b) => {
      const hashA = a.word.charCodeAt(0) * 31 + a.id.length;
      const hashB = b.word.charCodeAt(0) * 31 + b.id.length;
      return hashA - hashB;
    });
  }, [exercise, effectiveScript, sourceLanguage]);

  const tileById = useMemo(() => {
    const map = new Map<string, IndexedTile>();
    for (const tile of allTiles) {
      map.set(tile.id, tile);
    }
    return map;
  }, [allTiles]);

  const selectedTiles = selectedTileIds
    .map((id) => tileById.get(id))
    .filter((item): item is IndexedTile => Boolean(item));

  const addTile = (tile: IndexedTile) => {
    if (locked || selectedTileIds.includes(tile.id)) return;
    const nextIds = [...selectedTileIds, tile.id];
    onChangeSelection(
      nextIds,
      nextIds.map((id) => tileById.get(id)?.word ?? '')
    );
  };

  const removeTile = (tileId: string) => {
    if (locked) return;
    const nextIds = selectedTileIds.filter((id) => id !== tileId);
    onChangeSelection(
      nextIds,
      nextIds.map((id) => tileById.get(id)?.word ?? '')
    );
  };

  const tokenFont = exercise.answerIsKurdish
    ? getKurdishFontFamily(dialect, soraniScript, true)
    : getLatinFontFamily(true);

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

      <Text style={[styles.hint, { fontSize: 13 * fontScale }]}>{t('lesson.tapWordsHint')}</Text>

      {/* Answer tray — reverses horizontal flow cleanly when building RTL Sorani sentences */}
      <View
        style={[
          styles.answerTray,
          { flexDirection: answerIsRtl ? 'row-reverse' : 'row' },
        ]}
      >
        {selectedTiles.map((tile) => (
          <Pressable
            key={tile.id}
            disabled={locked}
            onPress={() => removeTile(tile.id)}
            style={[styles.wordChip, { borderColor: theme.primary, backgroundColor: theme.surfaceTint }]}
          >
            <Text
              style={[
                styles.wordChipText,
                {
                  fontFamily: tokenFont,
                  fontSize: 17 * fontScale,
                  writingDirection: answerIsRtl ? 'rtl' : 'ltr',
                  color: theme.primaryDark,
                },
              ]}
            >
              {tile.word}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Bank of available word tiles */}
      <View
        style={[
          styles.bankRow,
          { flexDirection: answerIsRtl ? 'row-reverse' : 'row' },
        ]}
      >
        {allTiles.map((tile) => {
          const used = selectedTileIds.includes(tile.id);
          return (
            <Pressable
              key={tile.id}
              disabled={locked || used}
              onPress={() => addTile(tile)}
              style={[
                styles.wordChip,
                used && styles.wordChipUsed,
              ]}
            >
              <Text
                style={[
                  styles.wordChipText,
                  {
                    fontFamily: tokenFont,
                    fontSize: 17 * fontScale,
                    writingDirection: answerIsRtl ? 'rtl' : 'ltr',
                    opacity: used ? 0 : 1,
                  },
                ]}
              >
                {tile.word}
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
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  promptText: {
    color: UI_COLORS.text,
  },
  hint: {
    fontFamily: getLatinFontFamily(false),
    color: UI_COLORS.textMuted,
  },
  answerTray: {
    minHeight: 74,
    flexWrap: 'wrap',
    gap: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: UI_COLORS.borderStrong,
    backgroundColor: UI_COLORS.card,
    alignItems: 'center',
  },
  bankRow: {
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    paddingTop: 6,
  },
  wordChip: {
    backgroundColor: UI_COLORS.card,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: UI_COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  wordChipUsed: {
    backgroundColor: UI_COLORS.lockedBg,
    borderColor: UI_COLORS.lockedBg,
  },
  wordChipText: {
    color: UI_COLORS.text,
  },
});
