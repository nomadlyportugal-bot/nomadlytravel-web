-- Create table for tracking Saas billing with Moloni
CREATE TABLE IF NOT EXISTS saas_billing_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id),
    stripe_invoice_id TEXT UNIQUE NOT NULL,
    moloni_document_id BIGINT NOT NULL,
    amount DECIMAL NOT NULL,
    currency TEXT DEFAULT 'EUR',
    status TEXT DEFAULT 'completed',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE saas_billing_logs ENABLE ROW LEVEL SECURITY;

-- Security Policy: Only service role (admin) can manage these logs
-- This is a backend-only table for auditing and preventing duplicates
CREATE POLICY "Service role can manage billing logs" ON saas_billing_logs
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Adding comment for clarity
COMMENT ON TABLE saas_billing_logs IS 'Logs for automated Moloni invoices linked to Stripe payments.';
