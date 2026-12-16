
import React from 'react';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { Button } from '@/components/ui/button';
import { ItineraryStep } from '@/types/itineraryTypes';
import { Plus } from 'lucide-react';
import { ItineraryStepEditor } from './ItineraryStepEditor';

interface StepListManagerProps {
  steps: Partial<ItineraryStep>[];
  itineraryId: string;
  onStepChange: (index: number, step: Partial<ItineraryStep>) => void;
  onStepDelete: (index: number) => void;
  onReorderSteps: (result: any) => void;
  onAddStep: () => void;
  showMapPicker?: (index: number, lat: number | null, lng: number | null, onSelect: (lat: number, lng: number) => void) => void;
}

export const StepListManager: React.FC<StepListManagerProps> = ({
  steps,
  itineraryId,
  onStepChange,
  onStepDelete,
  onReorderSteps,
  onAddStep,
  showMapPicker
}) => {
  return (
    <>
      <DragDropContext onDragEnd={onReorderSteps}>
        <Droppable droppableId="steps">
          {(provided) => (
            <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
              {steps.map((step, index) => (
                <ItineraryStepEditor
                  key={step.id || `new-step-${index}`}
                  step={step}
                  index={index}
                  itineraryId={itineraryId}
                  onStepChange={onStepChange}
                  onStepDelete={onStepDelete}
                  showMapPicker={showMapPicker}
                />
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
      
      <div className="mt-6 text-center">
        <Button onClick={onAddStep} type="button" variant="outline">
          <Plus className="h-4 w-4 mr-2" />
          Ajouter une étape
        </Button>
      </div>
    </>
  );
};
