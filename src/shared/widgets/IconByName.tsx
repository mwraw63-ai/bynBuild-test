import React from 'react';
import {
  Atom,
  Award,
  BookMarked,
  BookOpen,
  BrainCircuit,
  CalendarCheck,
  CheckCircle2,
  Compass,
  Cpu,
  Crown,
  Feather,
  Flame,
  Globe2,
  Landmark,
  Layers,
  MoonStar,
  Puzzle,
  Sigma,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';

interface IconByNameProps {
  name: string;
  size?: number;
  className?: string;
}

export const IconByName: React.FC<IconByNameProps> = ({
  name,
  size = 20,
  className = '',
}) => {
  const props = { size, strokeWidth: 1.85, className };

  switch (name) {
    case 'BookOpen':
      return <BookOpen {...props} />;
    case 'BrainCircuit':
      return <BrainCircuit {...props} />;
    case 'Puzzle':
      return <Puzzle {...props} />;
    case 'Atom':
      return <Atom {...props} />;
    case 'Landmark':
      return <Landmark {...props} />;
    case 'Globe2':
      return <Globe2 {...props} />;
    case 'Sigma':
      return <Sigma {...props} />;
    case 'Cpu':
      return <Cpu {...props} />;
    case 'Feather':
      return <Feather {...props} />;
    case 'MoonStar':
      return <MoonStar {...props} />;
    case 'Sparkles':
      return <Sparkles {...props} />;
    case 'CheckCircle2':
      return <CheckCircle2 {...props} />;
    case 'CalendarCheck':
      return <CalendarCheck {...props} />;
    case 'Flame':
      return <Flame {...props} />;
    case 'Compass':
      return <Compass {...props} />;
    case 'Award':
      return <Award {...props} />;
    case 'Zap':
      return <Zap {...props} />;
    case 'Layers':
      return <Layers {...props} />;
    case 'BookMarked':
      return <BookMarked {...props} />;
    case 'Crown':
      return <Crown {...props} />;
    case 'Trophy':
      return <Trophy {...props} />;
    case 'Star':
      return <Star {...props} />;
    default:
      return <Compass {...props} />;
  }
};
