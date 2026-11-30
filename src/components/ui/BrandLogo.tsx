import React from 'react';
import Svg, { Circle, Path, Polygon } from 'react-native-svg';

interface BrandLogoProps {
  size?: number;
  color?: string;
  accent?: string;
}

/**
 * Original Ferbunziman geometric sun-and-book emblem.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 40,
  color = '#0F766E',
  accent = '#D97706',
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" accessibilityLabel="Ferbunziman Logo">
      <Circle cx="32" cy="32" r="30" fill={color} />
      {/* Sun rays */}
      <Polygon points="32,8 35,17 29,17" fill={accent} />
      <Polygon points="32,56 35,47 29,47" fill={accent} />
      <Polygon points="8,32 17,29 17,35" fill={accent} />
      <Polygon points="56,32 47,29 47,35" fill={accent} />
      <Polygon points="15,15 22,19 19,22" fill={accent} />
      <Polygon points="49,15 45,22 42,19" fill={accent} />
      {/* Open book core */}
      <Path
        d="M20 26 C25 24, 30 25, 32 28 C34 25, 39 24, 44 26 L44 41 C39 39, 34 40, 32 43 C30 40, 25 39, 20 41 Z"
        fill="#FFFFFF"
      />
    </Svg>
  );
};
