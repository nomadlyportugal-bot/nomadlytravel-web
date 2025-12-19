import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface ContractTemplate {
  id: string;
  owner_id: string;
  template_name: string;
  owner_address: string | null;
  owner_nif: string | null;
  caution_amount: number | null;
  insurance_company: string | null;
  insurance_policy_number: string | null;
  custom_terms: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContractTemplateInput {
  template_name: string;
  owner_address?: string;
  owner_nif?: string;
  caution_amount?: number;
  insurance_company?: string;
  insurance_policy_number?: string;
  custom_terms?: string;
  is_default?: boolean;
}

export const useContractTemplates = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: templates, isLoading } = useQuery({
    queryKey: ['contract-templates', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from('owner_contract_templates')
        .select('*')
        .eq('owner_id', user.id)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as ContractTemplate[];
    },
    enabled: !!user?.id,
  });

  const { data: defaultTemplate } = useQuery({
    queryKey: ['contract-templates', user?.id, 'default'],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from('owner_contract_templates')
        .select('*')
        .eq('owner_id', user.id)
        .eq('is_default', true)
        .maybeSingle();

      if (error) throw error;
      return data as ContractTemplate | null;
    },
    enabled: !!user?.id,
  });

  const createTemplate = useMutation({
    mutationFn: async (input: ContractTemplateInput) => {
      if (!user?.id) throw new Error('Non authentifié');

      const { data, error } = await supabase
        .from('owner_contract_templates')
        .insert({
          owner_id: user.id,
          ...input,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contract-templates'] });
      toast.success('Modèle sauvegardé');
    },
    onError: (error) => {
      toast.error('Erreur lors de la sauvegarde du modèle');
      console.error(error);
    },
  });

  const updateTemplate = useMutation({
    mutationFn: async ({ id, ...input }: ContractTemplateInput & { id: string }) => {
      const { data, error } = await supabase
        .from('owner_contract_templates')
        .update(input)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contract-templates'] });
      toast.success('Modèle mis à jour');
    },
    onError: (error) => {
      toast.error('Erreur lors de la mise à jour');
      console.error(error);
    },
  });

  const deleteTemplate = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('owner_contract_templates')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contract-templates'] });
      toast.success('Modèle supprimé');
    },
    onError: (error) => {
      toast.error('Erreur lors de la suppression');
      console.error(error);
    },
  });

  return {
    templates: templates || [],
    defaultTemplate,
    isLoading,
    createTemplate,
    updateTemplate,
    deleteTemplate,
  };
};
