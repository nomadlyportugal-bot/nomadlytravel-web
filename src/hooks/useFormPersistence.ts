import { useEffect, useState } from 'react';

const STORAGE_KEY = 'add-campervan-draft';

export interface FormDraft {
  formValues: any;
  photos: Array<{
    preview: string;
    order: number;
    name: string;
    size: number;
    type: string;
  }>;
  pricingPeriods: any[];
  selectedOptions: any[];
  currentStep: number;
  timestamp: number;
}

export const useFormPersistence = () => {
  const [hasDraft, setHasDraft] = useState(false);

  useEffect(() => {
    const draft = localStorage.getItem(STORAGE_KEY);
    setHasDraft(!!draft);
  }, []);

  const saveFormData = (data: FormDraft) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setHasDraft(true);
    } catch (error) {
      console.error('Error saving draft:', error);
    }
  };

  const loadFormData = (): FormDraft | null => {
    try {
      const draft = localStorage.getItem(STORAGE_KEY);
      if (!draft) return null;
      return JSON.parse(draft);
    } catch (error) {
      console.error('Error loading draft:', error);
      return null;
    }
  };

  const clearFormData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      setHasDraft(false);
    } catch (error) {
      console.error('Error clearing draft:', error);
    }
  };

  return {
    saveFormData,
    loadFormData,
    clearFormData,
    hasDraft,
  };
};
