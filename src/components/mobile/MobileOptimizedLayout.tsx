import { ReactNode } from 'react';
import { useCapacitor, useSafeArea } from '@/hooks/useCapacitor';
import { cn } from '@/lib/utils';

interface MobileOptimizedLayoutProps {
  children: ReactNode;
  className?: string;
  withSafeArea?: boolean;
  withBottomNav?: boolean;
}

export function MobileOptimizedLayout({
  children,
  className,
  withSafeArea = true,
  withBottomNav = false
}: MobileOptimizedLayoutProps) {
  const { isNative, isIOS } = useCapacitor();
  const safeArea = useSafeArea();

  return (
    <div
      className={cn(
        'min-h-screen w-full',
        isNative && 'native-app',
        isIOS && 'ios-app',
        className
      )}
      style={{
        paddingTop: withSafeArea ? `max(${safeArea.top}px, env(safe-area-inset-top, 0px))` : undefined,
        paddingBottom: withSafeArea || withBottomNav
          ? `max(${safeArea.bottom}px, env(safe-area-inset-bottom, 0px))`
          : undefined,
        paddingLeft: withSafeArea ? `env(safe-area-inset-left, 0px)` : undefined,
        paddingRight: withSafeArea ? `env(safe-area-inset-right, 0px)` : undefined
      }}
    >
      {children}
    </div>
  );
}

interface TouchTargetProps {
  children: ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

export function TouchTarget({
  children,
  className,
  size = 'md',
  onClick
}: TouchTargetProps) {
  const sizeClasses = {
    sm: 'min-h-[40px] min-w-[40px]',
    md: 'min-h-[44px] min-w-[44px]',
    lg: 'min-h-[48px] min-w-[48px]'
  };

  return (
    <div
      className={cn(
        'flex items-center justify-center touch-manipulation',
        sizeClasses[size],
        'active:opacity-70 transition-opacity',
        className
      )}
      onClick={onClick}
      role="button"
      tabIndex={0}
    >
      {children}
    </div>
  );
}

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: ReactNode;
  className?: string;
}

export function PullToRefresh({
  onRefresh,
  children,
  className
}: PullToRefreshProps) {
  // Pull-to-refresh logic - simplified for web
  // In native, this would use Capacitor plugins
  
  return (
    <div className={cn('pull-to-refresh', className)}>
      {children}
    </div>
  );
}
