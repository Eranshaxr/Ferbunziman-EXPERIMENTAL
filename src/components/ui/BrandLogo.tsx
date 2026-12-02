import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Polygon, Rect, Text as SvgText, TSpan } from 'react-native-svg';
import { DARK_TOKENS, LIGHT_TOKENS } from '../../theme/tokens';
import { useAppTheme } from '../../theme/useTheme';

interface BrandLogoProps {
  size?: number;
  color?: string;
  accent?: string;
}

const ROJ_GOLD = DARK_TOKENS.gold;
const ICON_GREEN = '#1F8A45';
const LIGHT_ZIMAN = '#17261D';
const DARK_ZIMAN = '#FFFFFF';
const BUBBLE_WHITE = '#FFFFFF';

/**
 * Generates SVG polygon points for the 21-ray Roj sun centered at (cx, cy).
 */
function buildRojSunPath(cx: number, cy: number, outerR: number, innerR: number): string {
  const rays = 21;
  const pts: string[] = [];
  for (let i = 0; i < rays * 2; i++) {
    const angle = (i * Math.PI) / rays - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = (cx + Math.cos(angle) * r).toFixed(2);
    const y = (cy + Math.sin(angle) * r).toFixed(2);
    pts.push(`${i === 0 ? 'M' : 'L'}${x} ${y}`);
  }
  return `${pts.join(' ')} Z`;
}

const ROJ_PATH_HEADER = buildRojSunPath(48, 48, 22, 11.5);

/**
 * Original Ferbunziman geometric sun-and-book emblem (used where a square badge is desired).
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 40, color, accent }) => {
  const { tokens } = useAppTheme();
  const c = color ?? tokens.green;
  const a = accent ?? tokens.gold;

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" accessibilityLabel="Ferbunziman Logo">
      <Circle cx="32" cy="32" r="30" fill={c} />
      <Polygon points="32,8 35,17 29,17" fill={a} />
      <Polygon points="32,56 35,47 29,47" fill={a} />
      <Polygon points="8,32 17,29 17,35" fill={a} />
      <Polygon points="56,32 47,29 47,35" fill={a} />
      <Polygon points="15,15 22,19 19,22" fill={a} />
      <Polygon points="49,15 45,22 42,19" fill={a} />
      <Path
        d="M20 26 C25 24, 30 25, 32 28 C34 25, 39 24, 44 26 L44 41 C39 39, 34 40, 32 43 C30 40, 25 39, 20 41 Z"
        fill={BUBBLE_WHITE}
      />
    </Svg>
  );
};

/**
 * Vector SVG Ferbunziman full logo (Icon + Wordmark, exact 3.9:1 aspect ratio).
 * Runtime theme recoloring without any second file:
 * - Light Mode: "Ferbun" (#1F8A45), "ziman" (#17261D)
 * - Dark Mode:  "Ferbun" (#1F8A45), "ziman" (#FFFFFF)
 * - Icon stays identical in both themes (green square, white speech bubble, 21-ray #FDBD11 sun).
 */
export const FerbunzimanLogoSvg: React.FC<{
  height?: number;
  forceMode?: 'light' | 'dark';
}> = ({ height = 36, forceMode }) => {
  const { isDark } = useAppTheme();
  const darkActive = forceMode ? forceMode === 'dark' : isDark;
  const zimanColor = darkActive ? DARK_ZIMAN : LIGHT_ZIMAN;
  const width = Math.round(height * 3.9);

  return (
    <View style={styles.logoWrap} accessibilityLabel="Ferbunziman">
      <Svg
        width={width}
        height={height}
        viewBox="0 0 390 100"
        accessibilityLabel="Ferbunziman"
      >
        {/* App Icon: Green rounded square + white speech bubble + 21-ray Roj sun */}
        <G>
          <Rect x="4" y="6" width="88" height="88" rx="22" fill={ICON_GREEN} />
          <Circle cx="48" cy="48" r="30" fill={BUBBLE_WHITE} />
          <Polygon points="32,71 23,86 44,75" fill={BUBBLE_WHITE} />
          <Path d={ROJ_PATH_HEADER} fill={ROJ_GOLD} />
        </G>

        {/* Wordmark: "Ferbun" stays #1F8A45; "ziman" switches #17261D <-> #FFFFFF */}
        <SvgText
          x="108"
          y="65"
          fontFamily="NotoSans_700Bold, Noto Sans, sans-serif"
          fontSize="43"
          fontWeight="bold"
          letterSpacing="-0.5"
        >
          <TSpan fill={ICON_GREEN}>Ferbun</TSpan>
          <TSpan fill={zimanColor}>ziman</TSpan>
        </SvgText>
      </Svg>
    </View>
  );
};

// Keep backwards-compatible alias if imported elsewhere
export const FerbunzimanWordmark: React.FC<{ iconSize?: number; fontSize?: number }> = ({
  iconSize = 36,
}) => <FerbunzimanLogoSvg height={iconSize} />;

export const HEADER_LOGO_HEIGHT = 36;
export const LIGHT_OFF_WHITE_INTRO = LIGHT_TOKENS.background;

const styles = StyleSheet.create({
  logoWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
