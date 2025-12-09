import { useState, useMemo } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface PhotoFile {
  file: File;
  preview: string;
  order: number;
}
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PhotoUploader } from "@/components/campervans/PhotoUploader";
import { ContractSignature } from "@/components/owner/ContractSignature";
import { PhotoComparison } from "@/components/owner/PhotoComparison";
import { useCreateCheckOut } from "@/hooks/useCheckOuts";
import { uploadMultipleCheckInPhotos } from "@/lib/checkin-storage";
import { uploadSignature } from "@/lib/signature-storage";
import { AlertTriangle, Info, Trash2, Camera } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

interface CheckOutDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: any;
  checkIn: any;
}

export const CheckOutDialog = ({ open, onOpenChange, booking, checkIn }: CheckOutDialogProps) => {
  const { mutate: createCheckOut, isPending } = useCreateCheckOut();
  
  // Photos
  const [photos, setPhotos] = useState<PhotoFile[]>([]);
  
  // Vehicle condition
  const [exteriorCondition, setExteriorCondition] = useState({
    front: 'good' as const,
    rear: 'good' as const,
    left_side: 'good' as const,
    right_side: 'good' as const,
    roof: 'good' as const,
    notes: '',
  });
  
  const [interiorCondition, setInteriorCondition] = useState({
    seats: 'good' as const,
    dashboard: 'good' as const,
    floor: 'good' as const,
    kitchen: 'good' as const,
    bathroom: 'good' as const,
    notes: '',
  });
  
  // Equipment
  const [equipment, setEquipment] = useState({
    spare_tire: false,
    jack: false,
    warning_triangle: false,
    first_aid_kit: false,
    fire_extinguisher: false,
    gas_bottles: false,
    water_hose: false,
    electric_cable: false,
    leveling_blocks: false,
    outdoor_table: false,
    outdoor_chairs: false,
    notes: '',
  });
  
  // Details
  const [mileageEnd, setMileageEnd] = useState('');
  const [fuelLevelEnd, setFuelLevelEnd] = useState(100);
  const [notes, setNotes] = useState('');
  
  // Damages
  const [damageReported, setDamageReported] = useState(false);
  const [damageDescription, setDamageDescription] = useState('');
  const [damagePhotos, setDamagePhotos] = useState<PhotoFile[]>([]);
  
  // Signature
  const [signatureUrl, setSignatureUrl] = useState('');

  const isValid = useMemo(() => {
    const mileageValid = mileageEnd && parseInt(mileageEnd) > (checkIn?.mileage_start || 0);
    const photosValid = photos.length >= 3;
    const damageValid = !damageReported || (damageReported && damageDescription.trim().length > 0 && damagePhotos.length >= 1);
    
    return mileageValid && photosValid && damageValid;
  }, [mileageEnd, photos, damageReported, damageDescription, damagePhotos, checkIn]);

  // Validation messages
  const validationMessages = useMemo(() => {
    const messages: string[] = [];
    if (!mileageEnd || parseInt(mileageEnd) <= (checkIn?.mileage_start || 0)) {
      messages.push("Kilométrage retour invalide");
    }
    if (photos.length < 3) {
      messages.push(`Photos du véhicule : ${photos.length}/3 minimum`);
    }
    if (damageReported && damageDescription.trim().length === 0) {
      messages.push("Description des dommages requise");
    }
    if (damageReported && damagePhotos.length === 0) {
      messages.push("Au moins 1 photo des dommages requise");
    }
    return messages;
  }, [mileageEnd, photos, damageReported, damageDescription, damagePhotos, checkIn]);

  const clearDamageReport = () => {
    setDamageReported(false);
    setDamageDescription('');
    setDamagePhotos([]);
  };

  const handleSubmit = async () => {
    if (!isValid || !booking) return;

    try {
      // Upload vehicle photos - CORRECTED parameter order: bookingId, userId
      const photoUrls = await uploadMultipleCheckInPhotos(
        photos.map(p => p.file),
        booking.id,
        booking.user_id,
        'checkout'
      );

      // Upload damage photos if any
      let damagePhotoUrls: string[] = [];
      if (damageReported && damagePhotos.length > 0) {
        damagePhotoUrls = await uploadMultipleCheckInPhotos(
          damagePhotos.map(p => p.file),
          booking.id,
          booking.user_id,
          'checkout'
        );
      }

      // Upload signature if present
      let uploadedSignatureUrl = null;
      if (signatureUrl) {
        uploadedSignatureUrl = await uploadSignature(
          signatureUrl,
          booking.id,
          booking.user_id,
          'renter'
        );
      }

      // Combine all photo URLs
      const allPhotoUrls = [...photoUrls, ...damagePhotoUrls];

      // Create check-out
      createCheckOut({
        booking_id: booking.id,
        mileage_end: parseInt(mileageEnd),
        fuel_level_end: fuelLevelEnd,
        vehicle_condition_notes: notes,
        damage_reported: damageReported,
        damage_description: damageReported ? `${damageDescription}\n\nPhotos des dommages: ${damagePhotoUrls.length}` : null,
        photos_urls: allPhotoUrls,
        signature_url: uploadedSignatureUrl,
        exterior_condition: exteriorCondition,
        interior_condition: interiorCondition,
        equipment_checklist: equipment,
      }, {
        onSuccess: () => {
          onOpenChange(false);
          // Reset form
          setPhotos([]);
          setMileageEnd('');
          setFuelLevelEnd(100);
          setNotes('');
          clearDamageReport();
          setSignatureUrl('');
        }
      });
    } catch (error) {
      console.error('Error creating check-out:', error);
    }
  };

  const ConditionSelect = ({ label, value, onChange }: any) => (
    <div>
      <Label className="text-sm">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="excellent">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              Excellent
            </div>
          </SelectItem>
          <SelectItem value="good">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-500" />
              Bon
            </div>
          </SelectItem>
          <SelectItem value="fair">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-yellow-500" />
              Acceptable
            </div>
          </SelectItem>
          <SelectItem value="poor">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              Mauvais
            </div>
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  );

  const CheckboxItem = ({ id, label, checked, onCheckedChange }: any) => (
    <div className="flex items-center space-x-2">
      <Checkbox id={id} checked={checked} onCheckedChange={onCheckedChange} />
      <Label htmlFor={id} className="cursor-pointer text-sm">{label}</Label>
    </div>
  );

  const mileageDiff = mileageEnd && checkIn?.mileage_start 
    ? parseInt(mileageEnd) - checkIn.mileage_start 
    : 0;

  const fuelDiff = checkIn?.fuel_level_start 
    ? fuelLevelEnd - checkIn.fuel_level_start 
    : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Check-out - {booking?.campervans?.name}</DialogTitle>
          <DialogDescription>
            Réservation du {booking && format(new Date(booking.start_date), 'd MMM yyyy', { locale: fr })} au {booking && format(new Date(booking.end_date), 'd MMM yyyy', { locale: fr })}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="comparison" className="w-full">
          <TabsList className="grid grid-cols-6 w-full">
            <TabsTrigger value="comparison">Comparaison</TabsTrigger>
            <TabsTrigger value="photos">Photos</TabsTrigger>
            <TabsTrigger value="condition">État</TabsTrigger>
            <TabsTrigger value="equipment">Équipements</TabsTrigger>
            <TabsTrigger value="damages">Dommages</TabsTrigger>
            <TabsTrigger value="signature">Signature</TabsTrigger>
          </TabsList>

          <TabsContent value="comparison" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Check-in */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Check-in</CardTitle>
                  <CardDescription>
                    {checkIn && format(new Date(checkIn.check_in_date), 'd MMM yyyy HH:mm', { locale: fr })}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Kilométrage départ</p>
                    <p className="text-2xl font-bold">{checkIn?.mileage_start || 0} km</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Carburant</p>
                    <Progress value={checkIn?.fuel_level_start || 0} className="h-2" />
                    <p className="text-sm text-muted-foreground mt-1">{checkIn?.fuel_level_start || 0}%</p>
                  </div>
                  {checkIn?.photos_urls && checkIn.photos_urls.length > 0 && (
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">Photos</p>
                      <div className="grid grid-cols-3 gap-2">
                        {checkIn.photos_urls.slice(0, 6).map((url: string, i: number) => (
                          <img key={i} src={url} alt={`Check-in ${i + 1}`} className="w-full aspect-square object-cover rounded border border-border" />
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Check-out */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Check-out</CardTitle>
                  <CardDescription>Maintenant</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="mileage_end">Kilométrage retour *</Label>
                    <Input
                      id="mileage_end"
                      type="number"
                      min={checkIn?.mileage_start || 0}
                      value={mileageEnd}
                      onChange={(e) => setMileageEnd(e.target.value)}
                      placeholder="Ex: 86500"
                    />
                    {mileageDiff > 0 && (
                      <p className="text-sm text-green-600 mt-1">
                        +{mileageDiff} km parcourus
                      </p>
                    )}
                  </div>
                  <div>
                    <Label>Carburant actuel</Label>
                    <div className="space-y-2">
                      <Slider
                        min={0}
                        max={100}
                        step={5}
                        value={[fuelLevelEnd]}
                        onValueChange={([value]) => setFuelLevelEnd(value)}
                      />
                      <p className="text-sm text-muted-foreground">{fuelLevelEnd}%</p>
                    </div>
                    {fuelDiff < 0 && (
                      <Alert className="mt-2">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                          Niveau inférieur de {Math.abs(fuelDiff)}%
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {checkIn?.photos_urls && photos.length > 0 && (
              <div>
                <h3 className="font-semibold mb-4">Comparaison des photos</h3>
                <PhotoComparison
                  checkInPhotos={checkIn.photos_urls.slice(0, 4)}
                  checkOutPhotos={photos.slice(0, 4).map(p => p.preview)}
                />
              </div>
            )}
          </TabsContent>

          <TabsContent value="photos" className="space-y-4">
            <div>
              <Label>Photos du véhicule (min. 3)</Label>
              <p className="text-sm text-muted-foreground mb-3">
                Prenez des photos de l'état final du véhicule et du compteur kilométrique
              </p>
              <PhotoUploader
                photos={photos}
                onPhotosChange={setPhotos}
                maxPhotos={20}
              />
            </div>
          </TabsContent>

          <TabsContent value="condition" className="space-y-6">
            <div>
              <h3 className="font-semibold mb-4">État extérieur</h3>
              <div className="grid grid-cols-2 gap-4">
                <ConditionSelect
                  label="Avant"
                  value={exteriorCondition.front}
                  onChange={(v: any) => setExteriorCondition({...exteriorCondition, front: v})}
                />
                <ConditionSelect
                  label="Arrière"
                  value={exteriorCondition.rear}
                  onChange={(v: any) => setExteriorCondition({...exteriorCondition, rear: v})}
                />
                <ConditionSelect
                  label="Côté gauche"
                  value={exteriorCondition.left_side}
                  onChange={(v: any) => setExteriorCondition({...exteriorCondition, left_side: v})}
                />
                <ConditionSelect
                  label="Côté droit"
                  value={exteriorCondition.right_side}
                  onChange={(v: any) => setExteriorCondition({...exteriorCondition, right_side: v})}
                />
                <ConditionSelect
                  label="Toit"
                  value={exteriorCondition.roof}
                  onChange={(v: any) => setExteriorCondition({...exteriorCondition, roof: v})}
                />
              </div>
              <Textarea
                className="mt-4"
                placeholder="Notes sur l'état extérieur..."
                value={exteriorCondition.notes}
                onChange={(e) => setExteriorCondition({...exteriorCondition, notes: e.target.value})}
              />
            </div>

            <div>
              <h3 className="font-semibold mb-4">État intérieur</h3>
              <div className="grid grid-cols-2 gap-4">
                <ConditionSelect
                  label="Sièges"
                  value={interiorCondition.seats}
                  onChange={(v: any) => setInteriorCondition({...interiorCondition, seats: v})}
                />
                <ConditionSelect
                  label="Tableau de bord"
                  value={interiorCondition.dashboard}
                  onChange={(v: any) => setInteriorCondition({...interiorCondition, dashboard: v})}
                />
                <ConditionSelect
                  label="Sol"
                  value={interiorCondition.floor}
                  onChange={(v: any) => setInteriorCondition({...interiorCondition, floor: v})}
                />
                <ConditionSelect
                  label="Cuisine"
                  value={interiorCondition.kitchen}
                  onChange={(v: any) => setInteriorCondition({...interiorCondition, kitchen: v})}
                />
                <ConditionSelect
                  label="Salle de bain"
                  value={interiorCondition.bathroom}
                  onChange={(v: any) => setInteriorCondition({...interiorCondition, bathroom: v})}
                />
              </div>
              <Textarea
                className="mt-4"
                placeholder="Notes sur l'état intérieur..."
                value={interiorCondition.notes}
                onChange={(e) => setInteriorCondition({...interiorCondition, notes: e.target.value})}
              />
            </div>
          </TabsContent>

          <TabsContent value="equipment" className="space-y-4">
            <h3 className="font-semibold">Vérification des équipements</h3>
            <div className="grid grid-cols-2 gap-4">
              <CheckboxItem
                id="spare_tire"
                label="Roue de secours"
                checked={equipment.spare_tire}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, spare_tire: checked})}
              />
              <CheckboxItem
                id="jack"
                label="Cric"
                checked={equipment.jack}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, jack: checked})}
              />
              <CheckboxItem
                id="warning_triangle"
                label="Triangle de signalisation"
                checked={equipment.warning_triangle}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, warning_triangle: checked})}
              />
              <CheckboxItem
                id="first_aid_kit"
                label="Trousse de premiers secours"
                checked={equipment.first_aid_kit}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, first_aid_kit: checked})}
              />
              <CheckboxItem
                id="fire_extinguisher"
                label="Extincteur"
                checked={equipment.fire_extinguisher}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, fire_extinguisher: checked})}
              />
              <CheckboxItem
                id="gas_bottles"
                label="Bouteilles de gaz"
                checked={equipment.gas_bottles}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, gas_bottles: checked})}
              />
              <CheckboxItem
                id="water_hose"
                label="Tuyau d'eau"
                checked={equipment.water_hose}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, water_hose: checked})}
              />
              <CheckboxItem
                id="electric_cable"
                label="Câble électrique"
                checked={equipment.electric_cable}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, electric_cable: checked})}
              />
              <CheckboxItem
                id="leveling_blocks"
                label="Cales de nivellement"
                checked={equipment.leveling_blocks}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, leveling_blocks: checked})}
              />
              <CheckboxItem
                id="outdoor_table"
                label="Table extérieure"
                checked={equipment.outdoor_table}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, outdoor_table: checked})}
              />
              <CheckboxItem
                id="outdoor_chairs"
                label="Chaises extérieures"
                checked={equipment.outdoor_chairs}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, outdoor_chairs: checked})}
              />
            </div>
            <Textarea
              placeholder="Notes sur les équipements..."
              value={equipment.notes}
              onChange={(e) => setEquipment({...equipment, notes: e.target.value})}
            />
          </TabsContent>

          <TabsContent value="damages" className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="damage_reported"
                  checked={damageReported}
                  onCheckedChange={(checked) => setDamageReported(checked as boolean)}
                />
                <Label htmlFor="damage_reported" className="font-medium">
                  Des dommages ont été constatés
                </Label>
              </div>
              
              {damageReported && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={clearDamageReport}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Effacer le rapport
                </Button>
              )}
            </div>

            {damageReported && (
              <Card>
                <CardHeader>
                  <CardTitle>Rapport de dommages</CardTitle>
                  <CardDescription>
                    Décrivez précisément les dommages et ajoutez des photos
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Description des dommages *</Label>
                    <Textarea
                      value={damageDescription}
                      onChange={(e) => setDamageDescription(e.target.value)}
                      placeholder="Description détaillée des dommages (localisation, gravité, circonstances...)"
                      rows={4}
                      required={damageReported}
                    />
                  </div>

                  <div>
                    <Label className="flex items-center gap-2">
                      <Camera className="h-4 w-4" />
                      Photos des dommages (min. 1) *
                    </Label>
                    <p className="text-sm text-muted-foreground mb-3">
                      Prenez des photos claires des dommages constatés
                    </p>
                    <PhotoUploader
                      photos={damagePhotos}
                      onPhotosChange={setDamagePhotos}
                      maxPhotos={10}
                    />
                  </div>

                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      Ces informations seront utilisées pour le traitement de l'assurance.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="signature" className="space-y-4">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Le locataire doit signer pour confirmer la restitution du véhicule et l'exactitude du rapport.
              </AlertDescription>
            </Alert>

            <ContractSignature
              title="Signature du locataire"
              description="Confirmation de la restitution du véhicule"
              onSave={(signatureDataUrl) => setSignatureUrl(signatureDataUrl)}
              existingSignature={signatureUrl}
            />
          </TabsContent>
        </Tabs>

        {/* Validation feedback */}
        {validationMessages.length > 0 && (
          <Alert className="mt-4">
            <Info className="h-4 w-4" />
            <AlertDescription>
              <p className="font-medium mb-1">Pour valider le check-out :</p>
              <ul className="list-disc list-inside text-sm space-y-1">
                {validationMessages.map((msg, i) => (
                  <li key={i}>{msg}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={handleSubmit} disabled={!isValid || isPending}>
            {isPending ? "Enregistrement..." : "Enregistrer le check-out"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
