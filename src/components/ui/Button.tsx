import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from '@/utils/cn';

type ButtonVariant = 'primary' | 'secondary';
type ButtonSize = 'sm' | 'md' | 'lg';

const variantStyles: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-lime-highlight',
  secondary:
    'bg-surface-container-low border border-outline-strong text-on-surface hover:border-primary hover:text-primary',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-label-md gap-gutter-xs',
  md: 'px-6 py-3 text-label-lg gap-gutter-sm',
  lg: 'px-7 py-3.5 text-label-lg gap-gutter-sm',
};

const baseStyles =
  'group inline-flex items-center justify-center font-label rounded-sm e7-press transition-[background-color,border-color,color,transform] duration-[180ms] ease-state-change focus:outline-none focus-visible:ring-2 focus-visible:ring-primary';

interface LinkButtonProps extends Omit<LinkProps, 'className'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

export function LinkButton({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: LinkButtonProps) {
  return (
    <Link
      className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
      {...props}
    >
      {children}
    </Link>
  );
}

interface AnchorButtonProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
}

export function AnchorButton({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: AnchorButtonProps) {
  return (
    <a
      className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
      {...props}
    >
      {children}
    </a>
  );
}
