-- Add admin role to current user
INSERT INTO public.user_roles (user_id, role)
VALUES ('4a41ec47-662e-49f0-bfb1-ce5dadab4ced', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;

-- Create approved documents for the user to bypass verification
INSERT INTO public.owner_documents (owner_id, document_type, document_url, status, reviewed_at)
VALUES 
  ('4a41ec47-662e-49f0-bfb1-ce5dadab4ced', 'carte_grise', 'https://placeholder.com/carte_grise.pdf', 'approved', now()),
  ('4a41ec47-662e-49f0-bfb1-ce5dadab4ced', 'identity', 'https://placeholder.com/identity.pdf', 'approved', now())
ON CONFLICT DO NOTHING;

-- Create terms acceptance for the user
INSERT INTO public.terms_acceptance (user_id, terms_version, user_agent)
VALUES ('4a41ec47-662e-49f0-bfb1-ce5dadab4ced', 'v1.0', 'Admin auto-acceptance')
ON CONFLICT DO NOTHING;