import Stripe from 'https://esm.sh/stripe@14.21.0';

export const getStripeClient = () => {
  const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
  if (!stripeKey) {
    throw new Error('STRIPE_SECRET_KEY is not set');
  }
  return new Stripe(stripeKey, {
    apiVersion: '2023-10-16', // Ensure compatibility with the current Deno environment
    httpClient: Stripe.createFetchHttpClient(),
  });
};

export const verifyStripeSignature = async (req: Request, webhookSecret: string) => {
  const stripe = getStripeClient();
  const signature = req.headers.get('stripe-signature');
  if (!signature) {
    throw new Error('No stripe-signature header');
  }

  const body = await req.text();
  return stripe.webhooks.constructEvent(body, signature, webhookSecret);
};
