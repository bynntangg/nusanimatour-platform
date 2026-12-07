import React from 'react';
import {
  Award,
  Compass,
  Crown,
  Landmark,
  ScrollText,
  Sparkles,
  Trees,
} from 'lucide-react';

interface BadgeIconProps {
  image: string;
  size?: number;
}

export const BadgeIcon: React.FC<BadgeIconProps> = ({ image, size = 24 }) => {
  switch (image) {
    case 'heritage':
      return <Landmark size={size} aria-hidden="true" />;
    case 'culture':
      return <Sparkles size={size} aria-hidden="true" />;
    case 'nature':
      return <Trees size={size} aria-hidden="true" />;
    case 'island':
      return <Compass size={size} aria-hidden="true" />;
    case 'scroll':
      return <ScrollText size={size} aria-hidden="true" />;
    case 'crown':
      return <Crown size={size} aria-hidden="true" />;
    default:
      return <Award size={size} aria-hidden="true" />;
  }
};
