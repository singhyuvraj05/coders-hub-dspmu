import { cn } from '@/utils/cn';

interface BrandShieldLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses: Record<NonNullable<BrandShieldLogoProps['size']>, string> = {
  sm: 'w-9 h-9 p-1',
  md: 'w-10 h-10 p-1',
  lg: 'w-11 h-11 p-1.5',
};

export function BrandShieldLogo({ size = 'md', className }: BrandShieldLogoProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-center bg-surface-container-low border border-outline rounded-sm shrink-0 transition-colors duration-state-change group-hover:border-primary',
        sizeClasses[size],
        className
      )}
    >
      <img
        src="/assets/coders-hub-logo.png"
        alt="Coder's Hub DSPMU Official Shield Logo"
        width={601}
        height={654}
        className="w-full h-full object-contain"
      />
    </div>
  );
}
