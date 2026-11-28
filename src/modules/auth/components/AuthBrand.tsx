import {cn} from '../../../shared/lib/utils';

type AuthBrandProps = {
  tone?: 'light' | 'dark';
  caption?: string;
  className?: string;
  centered?: boolean;
  size?: 'sm' | 'md';
};

export default function AuthBrand({
  tone = 'light',
  caption = 'Workspace comercial',
  className,
  centered = false,
  size = 'md',
}: AuthBrandProps) {
  const isDark = tone === 'dark';
  const isSmall = size === 'sm';

  return (
    <div className={cn('flex min-w-0 items-center gap-3', centered && 'justify-center text-center', className)}>
      <div
        className={cn(
          'relative flex shrink-0 items-center justify-center border',
          isSmall ? 'size-9 rounded-xl' : 'size-11 rounded-2xl',
          isDark ? 'border-white/12 bg-white/5' : 'border-black/10 bg-ink shadow-button',
        )}
        aria-hidden
      >
        <div
          className={cn(
            'absolute rotate-45 border',
            isSmall ? 'size-5' : 'size-6',
            isDark ? 'border-[#9fc3ff]/65' : 'border-white/55',
          )}
        />
        <div
          className={cn(
            'rotate-45 bg-[linear-gradient(180deg,#7fb7ff_0%,#6981ff_100%)]',
            isSmall ? 'size-2' : 'size-2.5',
          )}
        />
      </div>

      <div className="min-w-0 leading-tight">
        <p
          className={cn(
            'truncate text-[13px] font-semibold tracking-[-0.01em]',
            isDark ? 'text-white' : 'text-ink',
          )}
        >
          Proposta Flex
        </p>
        {caption && (
          <p className={cn('truncate text-xs', isDark ? 'text-white/55' : 'text-ink-3')}>{caption}</p>
        )}
      </div>
    </div>
  );
}
