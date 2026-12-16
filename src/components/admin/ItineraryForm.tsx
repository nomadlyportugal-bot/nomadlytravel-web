
import React from 'react';
import { Itinerary, ItineraryTag } from '@/types/itineraryTypes';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MediaUploader } from '@/components/admin/MediaUploader';

interface ItineraryFormProps {
  itinerary: Itinerary;
  allTags: ItineraryTag[];
  selectedTags: string[];
  mainMedia: string[];
  itineraryId: string;
  onFieldChange: <K extends keyof Itinerary>(field: K, value: Itinerary[K]) => void;
  onToggleBooleanField: (field: 'is_premium' | 'is_for_children') => void;
  onToggleTag: (tagId: string) => void;
  onMediaChange: (media: string[]) => void;
}

export const ItineraryForm: React.FC<ItineraryFormProps> = ({
  itinerary,
  allTags,
  selectedTags,
  mainMedia,
  itineraryId,
  onFieldChange,
  onToggleBooleanField,
  onToggleTag,
  onMediaChange
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        {/* Informations générales */}
        <Card>
          <CardHeader>
            <CardTitle>Informations générales</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title">Titre</Label>
              <Input 
                id="title" 
                value={itinerary?.title || ''}
                onChange={(e) => onFieldChange('title', e.target.value)}
                placeholder="Titre de l'itinéraire"
                required
              />
            </div>
            <div>
              <Label htmlFor="short_description">Description</Label>
              <Textarea 
                id="short_description" 
                value={itinerary?.short_description || ''}
                onChange={(e) => onFieldChange('short_description', e.target.value)}
                placeholder="Description de l'itinéraire"
                required
                className="min-h-[150px]"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="duration">Durée (jours)</Label>
                <Input 
                  id="duration" 
                  type="number"
                  min="1"
                  value={itinerary?.duration || 1}
                  onChange={(e) => onFieldChange('duration', parseInt(e.target.value) || 1)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="type">Type</Label>
                <Select 
                  value={itinerary?.type || ''}
                  onValueChange={(value) => onFieldChange('type', value)}
                >
                  <SelectTrigger id="type">
                    <SelectValue placeholder="Type d'itinéraire" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Famille">Famille</SelectItem>
                    <SelectItem value="Digital Nomad">Digital Nomad</SelectItem>
                    <SelectItem value="Retraités">Retraités</SelectItem>
                    <SelectItem value="Aventurier">Aventurier</SelectItem>
                    <SelectItem value="Couple">Couple</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="difficulty">Difficulté</Label>
                <Select 
                  value={itinerary?.difficulty || ''}
                  onValueChange={(value) => onFieldChange('difficulty', value)}
                >
                  <SelectTrigger id="difficulty">
                    <SelectValue placeholder="Difficulté" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Facile</SelectItem>
                    <SelectItem value="moderate">Modérée</SelectItem>
                    <SelectItem value="challenging">Difficile</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Image principale */}
        <Card>
          <CardHeader>
            <CardTitle>Image principale</CardTitle>
          </CardHeader>
          <CardContent>
            <MediaUploader
              itineraryId={itineraryId}
              files={mainMedia}
              onFilesChange={onMediaChange}
              label="Image principale"
              maxFiles={1}
            />
            <p className="text-xs text-muted-foreground mt-2">
              Cette image sera utilisée comme vignette de l'itinéraire.
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Sidebar - Options et Tags */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Options</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="is_premium" className="flex-1">
                Contenu Premium
                <p className="text-xs text-muted-foreground">
                  Nécessite un abonnement
                </p>
              </Label>
              <Switch 
                id="is_premium" 
                checked={itinerary?.is_premium || false}
                onCheckedChange={() => onToggleBooleanField('is_premium')}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="is_for_children" className="flex-1">
                Adapté aux enfants
                <p className="text-xs text-muted-foreground">
                  Activités familiales
                </p>
              </Label>
              <Switch 
                id="is_for_children" 
                checked={itinerary?.is_for_children || false}
                onCheckedChange={() => onToggleBooleanField('is_for_children')}
              />
            </div>
            <div>
              <Label htmlFor="status">Statut</Label>
              <Select 
                value={itinerary?.status || 'premium'}
                onValueChange={(value) => onFieldChange('status', value as 'free' | 'premium')}
              >
                <SelectTrigger id="status">
                  <SelectValue placeholder="Statut" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="free">Gratuit</SelectItem>
                  <SelectItem value="premium">Premium</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
        
        {/* Tags */}
        <Card>
          <CardHeader>
            <CardTitle>Catégories</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {allTags.map(tag => (
                <Badge
                  key={tag.id}
                  variant={selectedTags.includes(tag.id) ? "default" : "outline"}
                  className={`cursor-pointer ${
                    selectedTags.includes(tag.id) 
                      ? "bg-nomadly-green hover:bg-nomadly-green/80" 
                      : ""
                  }`}
                  onClick={() => onToggleTag(tag.id)}
                >
                  {tag.name}
                </Badge>
              ))}
            </div>
            {allTags.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Aucune catégorie disponible
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
