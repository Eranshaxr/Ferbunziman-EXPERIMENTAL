import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../theme/useTheme';
import { FerbunzimanLogoSvg, HEADER_LOGO_HEIGHT } from './BrandLogo';

interface AppHeaderProps {
  onLogoPress?: () => void;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

/**
 * Centered persistent App Header displaying the Ferbunziman SVG logo (36 dp high, ~3.9:1 ratio).
 * Uses equal flex: 1 side slots and forced LTR direction so the logo stays horizontally
 * dead-center and unmirrored across both Kurmanci (LTR) and Sorani (RTL).
 */
export const AppHeader: React.FC<AppHeaderProps> = ({
  onLogoPress,
  leftSlot,
  rightSlot,
}) => {
  const { tokens } = useAppTheme();

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: tokens.surface,
          borderBottomColor: tokens.border,
        },
      ]}
    >
      <View style={styles.sideSlotLeft}>{leftSlot}</View>

      <Pressable
        onPress={onLogoPress}
        disabled={!onLogoPress}
        accessibilityRole="button"
        accessibilityLabel="Ferbunziman"
        style={styles.logoTouchTarget}
      >
        <FerbunzimanLogoSvg height={HEADER_LOGO_HEIGHT} />
      </Pressable>

      <View style={styles.sideSlotRight}>{rightSlot}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    direction: 'ltr',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderBottomWidth: 1,
    minHeight: 54,
  },
  sideSlotLeft: {
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  logoTouchTarget: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  sideSlotRight: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
