import { useState, useRef, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, QrCode, ShieldCheck, Printer, Copy, CheckCircle2 } from "lucide-react";
import { generateQRCodeSVG, generateQRCodeCSV } from "@/lib/qr-generator";
import { toast } from "sonner";

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  campervanName: string;
  campervanId: string;
}

export const QRCodeModal = ({ isOpen, onClose, campervanName, campervanId }: QRCodeModalProps) => {
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Construct the public URL for the campervan
  const publicUrl = `${window.location.origin}/campervans/${campervanId}`;
  
  // High-precision Canvas Drawing
  useEffect(() => {
    if (isOpen && canvasRef.current) {
      const data = generateQRCodeCSV(publicUrl);
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // We use a large margin (quiet zone) for maximum compatibility
        const margin = 8;
        const totalModules = data.moduleCount + margin * 2;
        // Internal resolution for crispness
        const internalSize = 1000; 
        const scale = internalSize / totalModules;
        
        canvas.width = internalSize;
        canvas.height = internalSize;
        
        // Background
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, internalSize, internalSize);
        
        // QR Modules
        ctx.fillStyle = 'black';
        for (let r = 0; r < data.moduleCount; r++) {
          for (let c = 0; c < data.moduleCount; c++) {
            if (data.modules[r][c]) {
              // We use floor/ceil/round carefully to avoid gaps
              ctx.fillRect(
                Math.round((c + margin) * scale),
                Math.round((r + margin) * scale),
                Math.ceil(scale),
                Math.ceil(scale)
              );
            }
          }
        }
      }
    }
  }, [isOpen, publicUrl]);
  
  const downloadPNG = () => {
    if (canvasRef.current) {
      const link = document.createElement('a');
      link.href = canvasRef.current.toDataURL('image/png');
      link.download = `nomadly-qr-${campervanName.toLowerCase().replace(/\s+/g, '-')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("QR Code téléchargé au format PNG (Compatible)");
    }
  };

  const copyUrl = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    toast.success("Lien copié !");
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    if (canvasRef.current) {
      const dataUrl = canvasRef.current.toDataURL();
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>QR Code - ${campervanName}</title>
              <style>
                body { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; font-family: sans-serif; }
                img { width: 400px; height: 400px; }
                h1 { margin-top: 20px; text-transform: uppercase; letter-spacing: 2px; }
              </style>
            </head>
            <body>
              <img src="${dataUrl}" />
              <h1>${campervanName}</h1>
              <p>Scannez pour réserver sur Nomadly</p>
            </body>
          </html>
        `);
        printWindow.document.close();
        // Wait for image to load before printing
        setTimeout(() => {
          printWindow.print();
        }, 500);
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-5xl bg-white border-none rounded-[2rem] overflow-y-auto max-h-[95vh] sm:max-h-[90vh] shadow-2xl p-0">
        <div className="flex flex-col md:flex-row">
          {/* Left Column: Visual Preview */}
          <div className="md:w-1/2 bg-slate-50 flex flex-col items-center justify-center p-8 lg:p-12 border-r border-slate-100">
            <div className="relative group">
              {/* Sticker Effect Background */}
              <div className="absolute -inset-4 bg-white rounded-[2.5rem] shadow-xl rotate-1 group-hover:rotate-0 transition-transform duration-500" />
              
              {/* QR Code Container */}
              <div className="relative flex flex-col items-center">
                <div className="flex items-center justify-center w-64 h-64 lg:w-80 lg:h-80 bg-white p-2">
                  <canvas 
                    ref={canvasRef}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="mt-4 flex flex-col items-center">
                  <div className="text-[10px] font-black tracking-[0.2em] text-slate-400 uppercase mb-1">Scannez & Réservez</div>
                  <div className="text-xl font-black text-slate-800 tracking-tight">NOMADLY</div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-black uppercase tracking-widest">
              <ShieldCheck className="h-3.5 w-3.5" />
              Généré par Nomadly-Radical Engine
            </div>
          </div>

          {/* Right Column: Actions & Details */}
          <div className="md:w-1/2 p-8 lg:p-12 flex flex-col">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-primary/10 text-primary rounded-2xl">
                  <QrCode className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight line-clamp-1 lowercase">
                    {campervanName}
                  </h2>
                  <p className="text-slate-500 font-medium">Kit de visibilité Permanent</p>
                </div>
              </div>

              <div className="space-y-6 mb-8">
                <div className="space-y-2">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Pourquoi utiliser ce code ?</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Ce code est lié directement à votre annonce. Imprimez-le et collez-le sur la vitre ou la carrosserie de votre van pour capter les voyageurs lors de vos déplacements ou stationnements.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Lien direct de l'annonce</h4>
                  <div className="flex items-center gap-2 p-2.5 bg-white rounded-xl border border-slate-100 overflow-hidden">
                    <p className="text-xs text-slate-400 truncate flex-1 font-mono uppercase tracking-tighter">
                      {publicUrl}
                    </p>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-primary shrink-0" onClick={copyUrl}>
                      {copied ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-6 border-t border-slate-100">
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="rounded-2xl h-14 font-bold border-2" onClick={handlePrint}>
                  <Printer className="mr-2 h-5 w-5" />
                  Imprimer
                </Button>
                <Button className="rounded-2xl h-14 bg-slate-900 text-white hover:bg-slate-800 font-bold shadow-lg" onClick={downloadPNG}>
                  <Download className="mr-2 h-5 w-5" />
                  Télécharger PNG
                </Button>
              </div>
              <p className="text-[9px] text-center text-slate-400 font-bold uppercase tracking-widest">
                Support Universel : JPG, PNG, PDF compatibles
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
