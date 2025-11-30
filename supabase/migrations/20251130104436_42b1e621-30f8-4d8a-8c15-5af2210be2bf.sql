-- Add new columns to profiles table for contract and booking management
ALTER TABLE profiles 
  ADD COLUMN IF NOT EXISTS address text,
  ADD COLUMN IF NOT EXISTS nif text,
  ADD COLUMN IF NOT EXISTS date_of_birth date,
  ADD COLUMN IF NOT EXISTS nationality text,
  ADD COLUMN IF NOT EXISTS driving_license_number text,
  ADD COLUMN IF NOT EXISTS driving_license_expiry date,
  ADD COLUMN IF NOT EXISTS driving_license_country text;

-- Add index on nif for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_nif ON profiles(nif);

-- Add index on driving_license_number for faster lookups
CREATE INDEX IF NOT EXISTS idx_profiles_license ON profiles(driving_license_number);