import React from 'react';
import Svg, { Circle, Ellipse, Path, Rect, Text as SvgText } from 'react-native-svg';

interface Props {
  illustrationKey: string;
  size?: number;
}

/**
 * Clean custom SVG illustrations for A1 image-matching exercises so the app works
 * reliably offline without external image dependencies.
 */
export const VocabIllustration: React.FC<Props> = ({ illustrationKey, size = 64 }) => {
  switch (illustrationKey) {
    case 'water':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Path
            d="M32 8 C22 24, 14 33, 14 42 C14 52, 22 58, 32 58 C42 58, 50 52, 50 42 C50 33, 42 24, 32 8 Z"
            fill="#0EA5E9"
          />
          <Path
            d="M24 41 C24 46, 27 50, 31 51"
            stroke="#BAE6FD"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      );

    case 'bread':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Ellipse cx="32" cy="36" rx="24" ry="15" fill="#D97706" />
          <Ellipse cx="32" cy="33" rx="20" ry="11" fill="#F59E0B" />
          <Path d="M22 28 L26 36 M32 26 L34 36 M41 28 L39 36" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" />
        </Svg>
      );

    case 'tea':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Path d="M18 24 L42 24 L38 50 L22 50 Z" fill="#F8FAFC" stroke="#64748B" strokeWidth="2.5" />
          <Path d="M20 31 L40 31 L38 48 L22 48 Z" fill="#B45309" />
          <Path d="M42 29 C49 29, 49 41, 40 41" stroke="#64748B" strokeWidth="3" fill="none" />
          <Path d="M25 18 C24 14, 27 12, 26 9 M34 18 C33 14, 36 12, 35 9" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" fill="none" />
        </Svg>
      );

    case 'apple':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Path d="M32 18 C20 14, 12 24, 14 38 C16 50, 24 56, 32 54 C40 56, 48 50, 50 38 C52 24, 44 14, 32 18 Z" fill="#DC2626" />
          <Path d="M32 18 L34 10" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
          <Path d="M34 12 C40 8, 45 10, 44 15 C39 16, 36 15, 34 12 Z" fill="#16A34A" />
        </Svg>
      );

    case 'milk':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Rect x="21" y="18" width="22" height="38" rx="4" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" />
          <Path d="M21 22 L32 10 L43 22" fill="#BAE6FD" stroke="#0284C7" strokeWidth="2.5" />
          <Circle cx="32" cy="38" r="6" fill="#FFFFFF" />
        </Svg>
      );

    case 'coffee':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Rect x="16" y="24" width="28" height="24" rx="6" fill="#78350F" />
          <Ellipse cx="30" cy="24" rx="14" ry="4" fill="#451A03" />
          <Path d="M44 28 C51 28, 51 40, 44 40" stroke="#78350F" strokeWidth="3.5" fill="none" />
          <Rect x="14" y="49" width="32" height="4" rx="2" fill="#A8A29E" />
        </Svg>
      );

    case 'house':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Path d="M10 30 L32 12 L54 30" fill="#EF4444" />
          <Rect x="16" y="30" width="32" height="24" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <Rect x="27" y="38" width="10" height="16" fill="#92400E" />
        </Svg>
      );

    case 'sun':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Circle cx="32" cy="32" r="14" fill="#F59E0B" />
          <Path
            d="M32 8 V14 M32 50 V56 M8 32 H14 M50 32 H56 M15 15 L20 20 M44 44 L49 49 M49 15 L44 20 M20 44 L15 49"
            stroke="#F59E0B"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </Svg>
      );

    case 'family':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Circle cx="21" cy="22" r="6" fill="#0F766E" />
          <Path d="M12 48 C12 37, 30 37, 30 48" fill="#0F766E" />
          <Circle cx="43" cy="22" r="6" fill="#4338CA" />
          <Path d="M34 48 C34 37, 52 37, 52 48" fill="#4338CA" />
          <Circle cx="32" cy="32" r="4.5" fill="#D97706" />
          <Path d="M26 50 C26 42, 38 42, 38 50" fill="#D97706" />
        </Svg>
      );

    case 'fire':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Path
            d="M32 8 C40 20, 48 28, 48 39 C48 49, 41 56, 32 56 C23 56, 16 49, 16 39 C16 30, 22 23, 27 17 C28 22, 31 23, 32 8 Z"
            fill="#E5252F"
          />
          <Path
            d="M32 24 C37 31, 40 36, 40 42 C40 48, 36 52, 32 52 C28 52, 24 48, 24 42 C24 36, 28 31, 32 24 Z"
            fill="#FDBD11"
          />
        </Svg>
      );

    case 'drum':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Rect x="14" y="20" width="36" height="26" rx="6" fill="#C9920A" stroke="#78350F" strokeWidth="2.5" />
          <Ellipse cx="32" cy="20" rx="18" ry="6" fill="#FEF3C7" stroke="#78350F" strokeWidth="2" />
          <Path d="M18 24 L26 44 M32 25 L32 46 M46 24 L38 44" stroke="#FDBD11" strokeWidth="2.5" />
        </Svg>
      );

    case 'cloth':
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Path
            d="M16 14 L26 12 L32 18 L38 12 L48 14 L54 26 L46 30 L44 22 L44 52 L20 52 L20 22 L18 30 L10 26 Z"
            fill="#3DBE6E"
            stroke="#1F8A45"
            strokeWidth="2"
          />
          <Rect x="20" y="32" width="24" height="5" fill="#FDBD11" />
        </Svg>
      );

    case 'number':
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Rect x="10" y="10" width="44" height="44" rx="12" fill="#E0E7FF" stroke="#4338CA" strokeWidth="2.5" />
          <SvgText
            x="32"
            y="40"
            fontSize="24"
            fontWeight="bold"
            fill="#312E81"
            textAnchor="middle"
          >
            123
          </SvgText>
        </Svg>
      );
  }
};
