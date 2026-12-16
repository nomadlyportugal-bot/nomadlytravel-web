
import React from 'react';
import { Card } from '@/components/ui/card';
import { MapPin } from 'lucide-react';

interface FallbackMapProps {
  height?: string;
  onRetry?: () => void;
  message?: string;
}

export function FallbackMap({ 
  height = '400px', 
  onRetry,
  message = "Carte non disponible"
}: FallbackMapProps) {
  return (
    <Card className="overflow-hidden">
      <div 
        style={{ height, width: '100%' }}
        className="rounded-md bg-secondary/10 flex flex-col items-center justify-center"
      >
        <MapPin className="h-12 w-12 text-muted-foreground mb-2" />
        <p className="text-sm text-muted-foreground">{message}</p>
        {onRetry && (
          <button 
            className="mt-2 text-xs text-nomadly-green hover:underline" 
            onClick={onRetry}
          >
            Réessayer
          </button>
        )}
      </div>
    </Card>
  );
}
