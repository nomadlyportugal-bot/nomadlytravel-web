import { useState, useRef, ReactNode } from 'react';
import { motion, PanInfo, useAnimation } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useHaptics } from '@/hooks/useCapacitor';

interface SwipeableCardProps {
  children: ReactNode;
  className?: string;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  leftAction?: ReactNode;
  rightAction?: ReactNode;
  swipeThreshold?: number;
}

export function SwipeableCard({
  children,
  className,
  onSwipeLeft,
  onSwipeRight,
  leftAction,
  rightAction,
  swipeThreshold = 100
}: SwipeableCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const controls = useAnimation();
  const constraintsRef = useRef(null);
  const { impact } = useHaptics();

  const handleDragEnd = async (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    setIsDragging(false);
    const offset = info.offset.x;
    const velocity = info.velocity.x;

    if (offset > swipeThreshold || velocity > 500) {
      if (onSwipeRight) {
        await impact('medium');
        onSwipeRight();
      }
      await controls.start({ x: 0, transition: { type: 'spring', stiffness: 500, damping: 30 } });
    } else if (offset < -swipeThreshold || velocity < -500) {
      if (onSwipeLeft) {
        await impact('medium');
        onSwipeLeft();
      }
      await controls.start({ x: 0, transition: { type: 'spring', stiffness: 500, damping: 30 } });
    } else {
      await controls.start({ x: 0, transition: { type: 'spring', stiffness: 500, damping: 30 } });
    }
  };

  return (
    <div ref={constraintsRef} className={cn('relative overflow-hidden', className)}>
      {/* Left action background */}
      {leftAction && (
        <div className="absolute left-0 top-0 bottom-0 flex items-center justify-start px-4 bg-primary text-primary-foreground">
          {leftAction}
        </div>
      )}
      
      {/* Right action background */}
      {rightAction && (
        <div className="absolute right-0 top-0 bottom-0 flex items-center justify-end px-4 bg-destructive text-destructive-foreground">
          {rightAction}
        </div>
      )}

      <motion.div
        drag="x"
        dragConstraints={{ left: -150, right: 150 }}
        dragElastic={0.1}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={handleDragEnd}
        animate={controls}
        className={cn(
          'relative z-10 bg-card',
          isDragging && 'cursor-grabbing'
        )}
      >
        {children}
      </motion.div>
    </div>
  );
}
