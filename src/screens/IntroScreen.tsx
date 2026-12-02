import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Dimensions,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FerbunzimanLogoSvg, HEADER_LOGO_HEIGHT } from '../components/ui/BrandLogo';
import { SoundManager } from '../services/soundManager';
import { getLatinFontFamily } from '../theme/dialects';
import { DARK_TOKENS } from '../theme/tokens';
import { useAppTheme } from '../theme/useTheme';

const MAHABAD_IMG = require('../../assets/images/republic_of_mahabad.png');
const ROJ_IMG = require('../../assets/images/roj_emblem.png');

const ROJ_GOLD = DARK_TOKENS.gold;
const LIGHT_INTRO_BG = '#F7FAF8';
const INTRO_LOGO_HEIGHT = 76;

interface IntroScreenProps {
  onFinish: () => void;
}

export const IntroScreen: React.FC<IntroScreenProps> = ({ onFinish }) => {
  const { isDark, tokens } = useAppTheme();
  const [waitingForTap, setWaitingForTap] = useState(Platform.OS === 'web');
  const [reduceMotion, setReduceMotion] = useState(false);
  const finishedRef = useRef(false);

  const { width, height } = Dimensions.get('window');
  const maxDim = Math.max(width, height);
  const bgColor = isDark ? DARK_TOKENS.background : LIGHT_INTRO_BG;

  // Animated values
  const bgOpacity = useRef(new Animated.Value(1)).current;
  const mahabadOpacity = useRef(new Animated.Value(0)).current;
  const mahabadScale = useRef(new Animated.Value(1)).current;
  const goldFillOpacity = useRef(new Animated.Value(0)).current;
  const goldFillScale = useRef(new Animated.Value(0.15)).current;
  const peakEffectOpacity = useRef(new Animated.Value(0)).current;
  const peakEffectScale = useRef(new Animated.Value(0.6)).current;
  const rojOpacity = useRef(new Animated.Value(0)).current;
  const rojScale = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.85)).current;
  const logoTranslateY = useRef(new Animated.Value(0)).current;

  const finishIntro = (skipped = false) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    SoundManager.stopIntro().catch(() => {});
    if (skipped) {
      SoundManager.stopAnthem().catch(() => {});
    }
    onFinish();
  };

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setReduceMotion(enabled);
      })
      .catch(() => {});

    Promise.all([
      SoundManager.preload(),
      ...[MAHABAD_IMG, ROJ_IMG].map((img) => {
        try {
          const resolved = Image.resolveAssetSource(img);
          if (resolved?.uri && Image.prefetch) {
            return Image.prefetch(resolved.uri).catch(() => {});
          }
        } catch {
          // Ignore
        }
        return Promise.resolve();
      }),
    ]).then(() => {
      if (mounted && Platform.OS !== 'web') {
        startSequence();
      }
    });

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startSequence = () => {
    setWaitingForTap(false);
    const totalMs = Math.max(5000, SoundManager.getIntroDurationMs()) + 2000;
    const useNative = Platform.OS !== 'web';

    const fadeInMs = Math.round(totalMs * 0.08);
    const zoomMs = Math.round(totalMs * 0.50);
    const goldMs = Math.round(totalMs * 0.08);
    const holdLogoMs = 500;
    const flyToHeaderMs = 520;

    // Shared-element target: fly centered large logo up into header position (height 36 dp)
    const targetScale = HEADER_LOGO_HEIGHT / INTRO_LOGO_HEIGHT;
    const targetTranslateY = -(height / 2) + 27;

    SoundManager.playIntro().catch(() => {});
    SoundManager.playAnthem10s().catch(() => {});

    if (reduceMotion) {
      logoScale.setValue(1);
      Animated.sequence([
        Animated.timing(mahabadOpacity, { toValue: 1, duration: 500, useNativeDriver: useNative }),
        Animated.delay(900),
        Animated.parallel([
          Animated.timing(mahabadOpacity, { toValue: 0, duration: 400, useNativeDriver: useNative }),
          Animated.timing(rojOpacity, { toValue: 1, duration: 400, useNativeDriver: useNative }),
        ]),
        Animated.delay(900),
        Animated.parallel([
          Animated.timing(rojOpacity, { toValue: 0, duration: 400, useNativeDriver: useNative }),
          Animated.timing(logoOpacity, { toValue: 1, duration: 400, useNativeDriver: useNative }),
        ]),
        Animated.delay(holdLogoMs),
        Animated.timing(bgOpacity, { toValue: 0, duration: 400, useNativeDriver: useNative }),
      ]).start(() => finishIntro(false));
      return;
    }

    const fullCoverScale = Math.max(8, (maxDim / 120) * 1.4);

    Animated.sequence([
      // 1. Mahabad emblem fades in
      Animated.timing(mahabadOpacity, {
        toValue: 1,
        duration: fadeInMs,
        easing: Easing.out(Easing.quad),
        useNativeDriver: useNative,
      }),
      // 2. Ease-in zoom into golden sun + seamless #FDBD11 expansion
      Animated.parallel([
        Animated.timing(mahabadScale, {
          toValue: 3.4,
          duration: zoomMs,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: useNative,
        }),
        Animated.timing(goldFillOpacity, {
          toValue: 1,
          duration: zoomMs,
          easing: Easing.in(Easing.quad),
          useNativeDriver: useNative,
        }),
        Animated.timing(goldFillScale, {
          toValue: fullCoverScale,
          duration: zoomMs + goldMs,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: useNative,
        }),
      ]),
      // 3. Riser Peak: Dark = white flash, Light = #FDBD11 golden glow burst + Roj overshoot pop
      Animated.parallel([
        Animated.timing(mahabadOpacity, { toValue: 0, duration: 60, useNativeDriver: useNative }),
        Animated.sequence([
          Animated.parallel([
            Animated.timing(peakEffectOpacity, {
              toValue: isDark ? 0.9 : 0.75,
              duration: 70,
              useNativeDriver: useNative,
            }),
            Animated.timing(peakEffectScale, {
              toValue: 2.6,
              duration: 280,
              easing: Easing.out(Easing.cubic),
              useNativeDriver: useNative,
            }),
          ]),
          Animated.timing(peakEffectOpacity, {
            toValue: 0,
            duration: 240,
            useNativeDriver: useNative,
          }),
        ]),
        Animated.timing(goldFillOpacity, { toValue: 0, duration: 220, useNativeDriver: useNative }),
        Animated.timing(rojOpacity, { toValue: 1, duration: 80, useNativeDriver: useNative }),
        Animated.sequence([
          Animated.timing(rojScale, {
            toValue: 1.18,
            duration: 240,
            easing: Easing.out(Easing.back(1.6)),
            useNativeDriver: useNative,
          }),
          Animated.spring(rojScale, {
            toValue: 1,
            friction: 6,
            tension: 110,
            useNativeDriver: useNative,
          }),
        ]),
      ]),
      Animated.delay(220),
      // 4. Roj sun shrinks as full SVG Logo pops in
      Animated.parallel([
        Animated.timing(rojScale, { toValue: 0.32, duration: 360, useNativeDriver: useNative }),
        Animated.timing(rojOpacity, { toValue: 0, duration: 300, useNativeDriver: useNative }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 260, useNativeDriver: useNative }),
        Animated.spring(logoScale, { toValue: 1, friction: 5, tension: 120, useNativeDriver: useNative }),
      ]),
      // 5. Hold logo ~0.5s
      Animated.delay(holdLogoMs),
      // 6. Shared-element transition: shrink and fly logo up into the centered Header
      Animated.parallel([
        Animated.timing(logoTranslateY, {
          toValue: targetTranslateY,
          duration: flyToHeaderMs,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: useNative,
        }),
        Animated.timing(logoScale, {
          toValue: targetScale,
          duration: flyToHeaderMs,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: useNative,
        }),
        Animated.timing(bgOpacity, {
          toValue: 0,
          duration: flyToHeaderMs,
          easing: Easing.out(Easing.quad),
          useNativeDriver: useNative,
        }),
      ]),
    ]).start(() => finishIntro(false));
  };

  if (waitingForTap) {
    return (
      <Pressable onPress={startSequence} style={[styles.container, { backgroundColor: bgColor }]}>
        <View style={styles.tapCard}>
          <FerbunzimanLogoSvg height={56} />
          <Text style={[styles.tapHint, { color: tokens.textSecondary }]}>Tippen zum Starten</Text>
        </View>
      </Pressable>
    );
  }

  const lightEmblemShadow = !isDark
    ? {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.28,
        shadowRadius: 10,
        elevation: 8,
      }
    : undefined;

  return (
    <Pressable
      onPress={() => finishIntro(true)}
      style={[styles.container, { backgroundColor: bgColor }]}
    >
      <Animated.View style={[styles.backdrop, { backgroundColor: bgColor, opacity: bgOpacity }]} />

      <View style={styles.inner}>
        {/* Mahabad Emblem */}
        <Animated.Image
          source={MAHABAD_IMG}
          resizeMode="contain"
          style={[
            styles.mahabad,
            lightEmblemShadow,
            {
              opacity: mahabadOpacity,
              transform: [{ scale: mahabadScale }],
            },
          ]}
        />

        {/* Seamless #FDBD11 golden sun fill */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.goldCircle,
            {
              opacity: goldFillOpacity,
              transform: [{ scale: goldFillScale }],
            },
          ]}
        />

        {/* Peak effect: white flash in Dark Mode, golden glow-burst (#FDBD11) in Light Mode */}
        {isDark ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.flashOverlay,
              { backgroundColor: '#FFFFFF', opacity: peakEffectOpacity },
            ]}
          />
        ) : (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.goldBurstCircle,
              {
                opacity: peakEffectOpacity,
                transform: [{ scale: peakEffectScale }],
              },
            ]}
          />
        )}

        {/* Roj 21-ray sun */}
        <Animated.Image
          source={ROJ_IMG}
          resizeMode="contain"
          style={[
            styles.roj,
            lightEmblemShadow,
            {
              opacity: rojOpacity,
              transform: [{ scale: rojScale }],
            },
          ]}
        />

        {/* Shared-element SVG logo that pops in and flies up to the Header */}
        <Animated.View
          style={{
            position: 'absolute',
            opacity: logoOpacity,
            transform: [{ translateY: logoTranslateY }, { scale: logoScale }],
          }}
        >
          <FerbunzimanLogoSvg height={INTRO_LOGO_HEIGHT} />
        </Animated.View>

        <Animated.Text
          style={[styles.skipHint, { color: tokens.textSecondary, opacity: bgOpacity }]}
        >
          Tippen zum Überspringen
        </Animated.Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  inner: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tapCard: {
    alignItems: 'center',
    gap: 16,
    padding: 32,
  },
  tapHint: {
    fontFamily: getLatinFontFamily(false),
    fontSize: 15,
  },
  mahabad: {
    position: 'absolute',
    width: 210,
    height: 218,
  },
  goldCircle: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: ROJ_GOLD,
  },
  goldBurstCircle: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: ROJ_GOLD,
  },
  flashOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  roj: {
    position: 'absolute',
    width: 240,
    height: 240,
  },
  skipHint: {
    position: 'absolute',
    bottom: 32,
    fontFamily: getLatinFontFamily(false),
    fontSize: 12,
  },
});
