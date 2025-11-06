import { useState, useRef } from "react";
import SignatureCanvas from "react-signature-canvas";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Eraser, Save } from "lucide-react";

interface ContractSignatureProps {
  title: string;
  description: string;
  onSave: (signatureDataUrl: string) => void;
  existingSignature?: string;
  disabled?: boolean;
}

export const ContractSignature = ({
  title,
  description,
  onSave,
  existingSignature,
  disabled,
}: ContractSignatureProps) => {
  const sigCanvas = useRef<SignatureCanvas>(null);
  const [isEmpty, setIsEmpty] = useState(true);

  const handleClear = () => {
    sigCanvas.current?.clear();
    setIsEmpty(true);
  };

  const handleSave = () => {
    if (sigCanvas.current && !sigCanvas.current.isEmpty()) {
      const dataUrl = sigCanvas.current.toDataURL();
      onSave(dataUrl);
      setIsEmpty(true);
    }
  };

  const handleBegin = () => {
    setIsEmpty(false);
  };

  if (existingSignature) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
          <CardDescription>Signature enregistrée</CardDescription>
        </CardHeader>
        <CardContent>
          <img
            src={existingSignature}
            alt="Signature"
            className="border rounded-md bg-white"
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="border rounded-md bg-white">
          <SignatureCanvas
            ref={sigCanvas}
            canvasProps={{
              className: "w-full h-40",
            }}
            onBegin={handleBegin}
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleClear}
            disabled={disabled || isEmpty}
          >
            <Eraser className="h-4 w-4 mr-2" />
            Effacer
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={disabled || isEmpty}
          >
            <Save className="h-4 w-4 mr-2" />
            Enregistrer
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
