import { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Scan, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import NomadlyScanner from '@/integrations/capacitor/NomadlyScanner';

interface ScanButtonProps {
  onScanComplete: (url: string) => void;
  mode?: 'lidar' | 'panorama360';
}

export function ScanButton({ onScanComplete, mode = 'lidar' }: ScanButtonProps) {
  const [isScanning, setIsScanning] = useState(false);

  const handleScan = async () => {
    if (!Capacitor.isNativePlatform()) {
      toast.error('Le scanner 3D est uniquement disponible sur iPhone.');
      return;
    }

    setIsScanning(true);

    try {
      // Écouter l'événement scanComplete avant de démarrer
      const listener = await NomadlyScanner.addListener('scanComplete', (data) => {
        listener.remove();
        setIsScanning(false);
        if (data.url) {
          onScanComplete(data.url);
        }
      });

      await NomadlyScanner.startScan({ mode });
    } catch (err: any) {
      setIsScanning(false);
      const msg = err?.message || String(err);
      // Ne pas afficher d'erreur si l'utilisateur a simplement annulé
      if (!msg.includes('annulé') && !msg.includes('cancelled')) {
        toast.error(msg || 'Erreur lors du scan.');
      }
    }
  };

  return (
    <Button
      type="button"
      onClick={handleScan}
      disabled={isScanning}
      className="gap-2 px-8 py-3 rounded-2xl bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 transition-all shadow-lg disabled:opacity-60"
    >
      {isScanning ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" />
          Traitement en cours...
        </>
      ) : (
        <>
          <Scan className="w-5 h-5" />
          Démarrer le scan 3D
        </>
      )}
    </Button>
  );
}
