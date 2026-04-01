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
import { PhotoUploader } from "@/components/campervans/PhotoUploader";
import { ContractSignature } from "@/components/owner/ContractSignature";
import { useCreateCheckIn } from "@/hooks/useCheckIns";
import { uploadMultipleCheckInPhotos } from "@/lib/checkin-storage";
import { uploadSignature } from "@/lib/signature-storage";
import { useCapturePayment } from "@/hooks/useStripeConnect";
import { Info } from "lucide-react";
import { format } from "date-fns";
import * as locales from "date-fns/locale";
import { useTranslation } from "react-i18next";

interface CheckInDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: any;
}

export const CheckInDialog = ({ open, onOpenChange, booking }: CheckInDialogProps) => {
  const { t, i18n } = useTranslation();
  const dateLocale = (locales as any)[i18n.language] || locales.enUS;
  
  const { mutate: createCheckIn, isPending: isCreatingCheckIn } = useCreateCheckIn();
  const { mutate: capturePayment, isPending: isCapturingPayment } = useCapturePayment();
  
  const isPending = isCreatingCheckIn || isCapturingPayment;
  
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
  const [mileageStart, setMileageStart] = useState('');
  const [fuelLevelStart, setFuelLevelStart] = useState(100);
  const [notes, setNotes] = useState('');
  
  // Signature
  const [signatureUrl, setSignatureUrl] = useState('');

  const isValid = useMemo(() => {
    return (
      mileageStart && parseInt(mileageStart) > 0 &&
      photos.length >= 3 &&
      exteriorCondition.front && exteriorCondition.rear
    );
  }, [mileageStart, photos, exteriorCondition]);

  const handleSubmit = async () => {
    if (!isValid || !booking) return;

    try {
      // Upload photos
      const photoUrls = await uploadMultipleCheckInPhotos(
        photos.map(p => p.file),
        booking.user_id,
        booking.id,
        'checkin'
      );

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

      // Create check-in
      createCheckIn({
        booking_id: booking.id,
        mileage_start: parseInt(mileageStart),
        fuel_level_start: fuelLevelStart,
        vehicle_condition_notes: notes,
        photos_urls: photoUrls,
        signature_url: uploadedSignatureUrl,
        exterior_condition: exteriorCondition,
        interior_condition: interiorCondition,
        equipment_checklist: equipment,
      }, {
        onSuccess: () => {
          // Capture payment after check-in is recorded
          capturePayment(booking.id, {
            onSuccess: () => {
              onOpenChange(false);
              // Reset form
              setPhotos([]);
              setMileageStart('');
              setFuelLevelStart(100);
              setNotes('');
              setSignatureUrl('');
            }
          });
        }
      });
    } catch (error) {
      console.error('Error creating check-in:', error);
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
              {t('condition.excellent')}
            </div>
          </SelectItem>
          <SelectItem value="good">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-500" />
              {t('condition.good')}
            </div>
          </SelectItem>
          <SelectItem value="fair">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-yellow-500" />
              {t('condition.fair')}
            </div>
          </SelectItem>
          <SelectItem value="poor">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              {t('condition.poor')}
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('booking.checkIn')} - {booking?.campervans?.name}</DialogTitle>
          <DialogDescription>
            {t('common.from')} {booking && format(new Date(booking.start_date), 'd MMM yyyy', { locale: dateLocale })} {t('common.to')} {booking && format(new Date(booking.end_date), 'd MMM yyyy', { locale: dateLocale })}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="photos" className="w-full">
          <TabsList className="grid grid-cols-5 w-full">
            <TabsTrigger value="photos">Photos</TabsTrigger>
            <TabsTrigger value="condition">État</TabsTrigger>
            <TabsTrigger value="equipment">Équipements</TabsTrigger>
            <TabsTrigger value="details">Détails</TabsTrigger>
            <TabsTrigger value="signature">Signature</TabsTrigger>
          </TabsList>

          <TabsContent value="photos" className="space-y-4">
            <div>
              <Label>Photos du véhicule (min. 3)</Label>
              <p className="text-sm text-muted-foreground mb-3">
                Prenez des photos de l'avant, l'arrière, les côtés, l'intérieur et du compteur kilométrique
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
                  label={t('condition.front')}
                  value={exteriorCondition.front}
                  onChange={(v: any) => setExteriorCondition({...exteriorCondition, front: v})}
                />
                <ConditionSelect
                  label={t('condition.rear')}
                  value={exteriorCondition.rear}
                  onChange={(v: any) => setExteriorCondition({...exteriorCondition, rear: v})}
                />
                <ConditionSelect
                  label={t('condition.leftSide')}
                  value={exteriorCondition.left_side}
                  onChange={(v: any) => setExteriorCondition({...exteriorCondition, left_side: v})}
                />
                <ConditionSelect
                  label={t('condition.rightSide')}
                  value={exteriorCondition.right_side}
                  onChange={(v: any) => setExteriorCondition({...exteriorCondition, right_side: v})}
                />
                <ConditionSelect
                  label={t('condition.roof')}
                  value={exteriorCondition.roof}
                  onChange={(v: any) => setExteriorCondition({...exteriorCondition, roof: v})}
                />
              </div>
              <Textarea
                className="mt-4"
                placeholder={t('inventory.notes') + "..."}
                value={exteriorCondition.notes}
                onChange={(e) => setExteriorCondition({...exteriorCondition, notes: e.target.value})}
              />
            </div>

            <div>
              <h3 className="font-semibold mb-4">État intérieur</h3>
              <div className="grid grid-cols-2 gap-4">
                <ConditionSelect
                  label={t('condition.seats')}
                  value={interiorCondition.seats}
                  onChange={(v: any) => setInteriorCondition({...interiorCondition, seats: v})}
                />
                <ConditionSelect
                  label={t('condition.dashboard')}
                  value={interiorCondition.dashboard}
                  onChange={(v: any) => setInteriorCondition({...interiorCondition, dashboard: v})}
                />
                <ConditionSelect
                  label={t('condition.floor')}
                  value={interiorCondition.floor}
                  onChange={(v: any) => setInteriorCondition({...interiorCondition, floor: v})}
                />
                <ConditionSelect
                  label={t('condition.kitchen')}
                  value={interiorCondition.kitchen}
                  onChange={(v: any) => setInteriorCondition({...interiorCondition, kitchen: v})}
                />
                <ConditionSelect
                  label={t('condition.bathroom')}
                  value={interiorCondition.bathroom}
                  onChange={(v: any) => setInteriorCondition({...interiorCondition, bathroom: v})}
                />
              </div>
              <Textarea
                className="mt-4"
                placeholder={t('inventory.notes') + "..."}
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
                label={t('inventory.spare_tire')}
                checked={equipment.spare_tire}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, spare_tire: checked})}
              />
              <CheckboxItem
                id="jack"
                label={t('inventory.jack')}
                checked={equipment.jack}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, jack: checked})}
              />
              <CheckboxItem
                id="warning_triangle"
                label={t('inventory.warning_triangle')}
                checked={equipment.warning_triangle}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, warning_triangle: checked})}
              />
              <CheckboxItem
                id="first_aid_kit"
                label={t('inventory.first_aid_kit')}
                checked={equipment.first_aid_kit}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, first_aid_kit: checked})}
              />
              <CheckboxItem
                id="fire_extinguisher"
                label={t('inventory.fire_extinguisher')}
                checked={equipment.fire_extinguisher}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, fire_extinguisher: checked})}
              />
              <CheckboxItem
                id="gas_bottles"
                label={t('inventory.gas_bottles')}
                checked={equipment.gas_bottles}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, gas_bottles: checked})}
              />
              <CheckboxItem
                id="water_hose"
                label={t('inventory.water_hose')}
                checked={equipment.water_hose}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, water_hose: checked})}
              />
              <CheckboxItem
                id="electric_cable"
                label={t('inventory.electric_cable')}
                checked={equipment.electric_cable}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, electric_cable: checked})}
              />
              <CheckboxItem
                id="leveling_blocks"
                label={t('inventory.leveling_blocks')}
                checked={equipment.leveling_blocks}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, leveling_blocks: checked})}
              />
              <CheckboxItem
                id="outdoor_table"
                label={t('inventory.outdoor_table')}
                checked={equipment.outdoor_table}
                onCheckedChange={(checked: boolean) => setEquipment({...equipment, outdoor_table: checked})}
              />
              <CheckboxItem
                id="outdoor_chairs"
                label={t('inventory.outdoor_chairs')}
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

          <TabsContent value="details" className="space-y-6">
            <div>
              <Label htmlFor="mileage">Kilométrage de départ *</Label>
              <Input
                id="mileage"
                type="number"
                min="0"
                value={mileageStart}
                onChange={(e) => setMileageStart(e.target.value)}
                placeholder="Ex: 85000"
                required
              />
              <p className="text-sm text-muted-foreground mt-1">
                Prenez une photo du compteur dans l'onglet Photos
              </p>
            </div>

            <div>
              <Label htmlFor="fuel">Niveau de carburant (%)</Label>
              <div className="space-y-2">
                <Slider
                  id="fuel"
                  min={0}
                  max={100}
                  step={5}
                  value={[fuelLevelStart]}
                  onValueChange={([value]) => setFuelLevelStart(value)}
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Vide</span>
                  <span className="font-medium text-foreground">{fuelLevelStart}%</span>
                  <span>Plein</span>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="notes">Notes générales</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Observations particulières, éléments à signaler..."
                rows={4}
              />
            </div>
          </TabsContent>

          <TabsContent value="signature" className="space-y-4">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Le locataire doit signer pour confirmer que l'état du véhicule correspond à sa remise et qu'il a vérifié tous les équipements.
              </AlertDescription>
            </Alert>

            <ContractSignature
              title="Signature du locataire"
              description="Confirmation de la prise en charge du véhicule"
              onSave={(signatureDataUrl) => setSignatureUrl(signatureDataUrl)}
              existingSignature={signatureUrl}
            />
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button onClick={handleSubmit} disabled={!isValid || isPending}>
            {isPending ? "Enregistrement..." : "Enregistrer le check-in"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
