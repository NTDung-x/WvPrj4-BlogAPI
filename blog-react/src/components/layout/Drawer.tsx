import type { ReactNode } from 'react';
import { X } from 'lucide-react';

type DrawerProps = {
  side: 'left' | 'right';
  open: boolean;
  onClose: () => void;
  children: ReactNode;
};

export function Drawer({
  side,
  open,
  onClose,
  children,
}: DrawerProps) {
  return (
    <div className={`lg:hidden fixed inset-0 z-40 ${open ? '' : 'pointer-events-none'}`}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        className={`absolute top-0 bottom-0 ${
          side === 'left' ? 'left-0 border-r' : 'right-0 border-l'
        } w-75 max-w-[85vw] bg-surface border-line shadow-xl flex flex-col transition-transform duration-300 ${
          open
            ? 'translate-x-0'
            : side === 'left'
            ? '-translate-x-full'
            : 'translate-x-full'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 size-8 grid place-items-center rounded-md text-muted-foreground hover:bg-surface2 z-10"
        >
          <X className="size-4" />
        </button>
        {children}
      </div>
    </div>
  );
}