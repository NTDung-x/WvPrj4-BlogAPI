import { getInitials } from '@/lib/format';

const AVATAR_COLORS = [
  '#6366f1',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#8b5cf6',
];

function getColorIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % AVATAR_COLORS.length;
}

type UserAvatarProps = {
  name: string;
  size?: number;
  className?: string;
};

export function UserAvatar({ name, size = 28, className = '' }: UserAvatarProps) {
  const bg = AVATAR_COLORS[getColorIndex(name || 'U')];

  return (
    <div
      className={`shrink-0 rounded-full grid place-items-center text-white font-medium border border-line select-none ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: bg,
        fontSize: Math.round(size * 0.4),
      }}
      title={name}
    >
      {getInitials(name)}
    </div>
  );
}