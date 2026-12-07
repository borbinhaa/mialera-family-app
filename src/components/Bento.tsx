import { Image, type ImageStyle, type StyleProp } from 'react-native';

const POSES = {
  wave: require('@/assets/mascote/wave.webp'),
  happy: require('@/assets/mascote/happy.webp'),
  front: require('@/assets/mascote/front.webp'),
  content: require('@/assets/mascote/content.webp'),
  cozy: require('@/assets/mascote/cozy.webp'),
} as const;

export type Pose = keyof typeof POSES;

/** A arte do Bento do Mialera. Decorativa: o texto ao lado já diz o que importa. */
export function Bento({ pose = 'wave', size, style }: { pose?: Pose; size: number; style?: StyleProp<ImageStyle> }) {
  return (
    <Image
      source={POSES[pose]}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
