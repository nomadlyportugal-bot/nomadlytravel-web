import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface InvoiceItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  booking_id: string | null;
  user_id: string;
  invoice_type: string;
  customer_name: string;
  customer_email: string | null;
  customer_address: string | null;
  customer_nif: string | null;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  currency: string;
  items: InvoiceItem[];
  issued_at: string;
  pdf_url: string | null;
  status: string;
  created_at: string;
}

export const useInvoices = (userId: string | undefined) => {
  return useQuery({
    queryKey: ["invoices", userId],
    queryFn: async () => {
      if (!userId) throw new Error("User ID is required");

      const { data, error } = await supabase
        .from("invoices")
        .select("*")
        .eq("user_id", userId)
        .order("issued_at", { ascending: false });

      if (error) throw error;
      
      // Parse items from JSON
      return (data || []).map(invoice => ({
        ...invoice,
        items: (invoice.items as unknown as InvoiceItem[]) || []
      })) as Invoice[];
    },
    enabled: !!userId,
  });
};

export const useInvoiceByBooking = (bookingId: string | undefined) => {
  return useQuery({
    queryKey: ["invoice", "booking", bookingId],
    queryFn: async () => {
      if (!bookingId) throw new Error("Booking ID is required");

      const { data, error } = await supabase
        .from("invoices")
        .select("*")
        .eq("booking_id", bookingId)
        .maybeSingle();

      if (error) throw error;
      
      if (!data) return null;
      
      return {
        ...data,
        items: (data.items as unknown as InvoiceItem[]) || []
      } as Invoice;
    },
    enabled: !!bookingId,
  });
};
