
import React from 'react';
import { Button } from '@/components/ui/button';
import { MapPin } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface NavigationButtonsProps {
  latitude: number;
  longitude: number;
  address?: string;
  label?: string;
  className?: string;
}

export function NavigationButtons({
  latitude,
  longitude,
  address = '',
  label = 'Naviguer',
  className = ''
}: NavigationButtonsProps) {
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isAndroid = /Android/.test(navigator.userAgent);
  const isMobile = isIOS || isAndroid;

  const getGoogleMapsUrl = () => {
    const query = address ? encodeURIComponent(address) : `${latitude},${longitude}`;
    return `https://www.google.com/maps/search/?api=1&query=${query}`;
  };

  const getWazeUrl = () => {
    return `https://www.waze.com/ul?ll=${latitude},${longitude}&navigate=yes`;
  };

  const getAppleMapsUrl = () => {
    const query = address ? encodeURIComponent(address) : `${latitude},${longitude}`;
    return `https://maps.apple.com/?q=${query}`;
  };

  // Si c'est un appareil mobile, proposer les applications pertinentes
  if (isMobile) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className={className}>
            <MapPin className="mr-1 h-4 w-4" />
            {label}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem asChild>
            <a href={getGoogleMapsUrl()} target="_blank" rel="noopener noreferrer" className="flex items-center">
              <img src="/google-maps-icon.png" alt="Google Maps" className="w-4 h-4 mr-2" />
              Google Maps
            </a>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a href={getWazeUrl()} target="_blank" rel="noopener noreferrer" className="flex items-center">
              <img src="/waze-icon.png" alt="Waze" className="w-4 h-4 mr-2" />
              Waze
            </a>
          </DropdownMenuItem>
          {isIOS && (
            <DropdownMenuItem asChild>
              <a href={getAppleMapsUrl()} target="_blank" rel="noopener noreferrer" className="flex items-center">
                <img src="/apple-maps-icon.png" alt="Plans" className="w-4 h-4 mr-2" />
                Plans
              </a>
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Sur desktop, ouvrir directement Google Maps
  return (
    <Button 
      variant="outline" 
      size="sm"
      className={className}
      onClick={() => window.open(getGoogleMapsUrl(), '_blank')}
    >
      <MapPin className="mr-1 h-4 w-4" />
      {label}
    </Button>
  );
}
