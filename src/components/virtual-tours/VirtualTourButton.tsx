import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { VirtualTourViewer } from './VirtualTourViewer';
import { useVirtualTourByCampervan } from '@/hooks/useVirtualTours';
import { cn } from '@/lib/utils';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';

// Custom 360 icon
const Play360Icon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/>
    <path d="M2 12h20"/>
  </svg>
);

interface VirtualTourButtonProps {
  campervanId: string;
  className?: string;
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}

export function VirtualTourButton({
  campervanId,
  className,
  variant = 'outline',
  size = 'default'
}: VirtualTourButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { data: tour, isLoading } = useVirtualTourByCampervan(campervanId);

  // Don't render if no tour available
  if (isLoading || !tour || tour.scenes.length === 0) {
    return null;
  }

  return (
    <>
      <Button
        variant={variant}
        size={size}
        className={cn(
          "gap-2 min-h-[44px] touch-manipulation",
          className
        )}
        onClick={() => setIsOpen(true)}
      >
        <Play360Icon />
        <span>Visite 360°</span>
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent 
          className={cn(
            "p-0 overflow-hidden bg-black border-none",
            isFullscreen 
              ? "max-w-full w-screen h-screen m-0 rounded-none" 
              : "max-w-4xl w-[95vw]"
          )}
        >
          <VisuallyHidden>
            <DialogTitle>Visite virtuelle 360° - {tour.title}</DialogTitle>
          </VisuallyHidden>
          <VirtualTourViewer
            tour={tour}
            isFullscreen={isFullscreen}
            onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
            onClose={() => setIsOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
