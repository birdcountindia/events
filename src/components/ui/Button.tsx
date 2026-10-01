import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { ArrowRight } from '@/components/icons';
import { buttonClasses, type ButtonStyleProps } from './buttonStyles';

function Content({ children, arrow }: { children: ReactNode; arrow?: boolean }) {
  return (
    <>
      <span>{children}</span>
      {arrow && <ArrowRight className="size-[1.15em] shrink-0" aria-hidden />}
    </>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyleProps;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, arrow, block, className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonClasses({ variant, size, block }), className)}
      {...rest}
    >
      <Content arrow={arrow}>{children}</Content>
    </button>
  );
});

type ButtonLinkProps = LinkProps & ButtonStyleProps;

export function ButtonLink({
  variant,
  size,
  arrow,
  block,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link className={cn(buttonClasses({ variant, size, block }), className)} {...rest}>
      <Content arrow={arrow}>{children}</Content>
    </Link>
  );
}
