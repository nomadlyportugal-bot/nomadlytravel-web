import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || '';
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function main() {
  const email = 'appletest@nomadlytravel.com';
  const password = 'Appletest@2026';

  console.log("Attempting to sign in...");
  let { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    console.log("Sign in failed:", signInError.message);
    console.log("Attempting to sign up...");
    
    let { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          first_name: 'Apple',
          last_name: 'Test',
        }
      }
    });
    
    if (signUpError) {
      console.log("Sign up failed:", signUpError.message);
    } else {
      console.log("Sign up successful:", signUpData);
    }
  } else {
    console.log("Sign in successful:", signInData);
  }
}

main();
