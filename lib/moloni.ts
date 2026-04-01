const MOLONI_API_URL = 'https://api.moloni.pt/v1/';

export class MoloniClient {
  private clientId: string;
  private clientSecret: string;
  private username?: string;
  private password?: string;
  private companyId: string;
  private accessToken: string | null = null;

  constructor() {
    this.clientId = Deno.env.get('MOLONI_CLIENT_ID') || '';
    this.clientSecret = Deno.env.get('MOLONI_CLIENT_SECRET') || '';
    this.username = Deno.env.get('MOLONI_USERNAME');
    this.password = Deno.env.get('MOLONI_PASSWORD');
    this.companyId = Deno.env.get('MOLONI_COMPANY_ID') || '';

    if (!this.clientId || !this.clientSecret || !this.companyId) {
      throw new Error('MOLONI configuration missing (client_id, client_secret, company_id)');
    }
  }

  private async authenticate() {
    const params = new URLSearchParams({
      grant_type: 'password',
      client_id: this.clientId,
      client_secret: this.clientSecret,
      username: this.username || '',
      password: this.password || '',
    });

    const response = await fetch(`${MOLONI_API_URL}grant/`, {
      method: 'POST',
      body: params,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`Moloni Auth Failed: ${JSON.stringify(error)}`);
    }

    const data = await response.json();
    this.accessToken = data.access_token;
  }

  private async call(endpoint: string, data: any = {}) {
    if (!this.accessToken) {
      await this.authenticate();
    }

    const response = await fetch(`${MOLONI_API_URL}${endpoint}/?access_token=${this.accessToken}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        company_id: this.companyId,
        ...data,
      }),
    });

    const result = await response.json();
    
    // Handle expired token
    if (result.error && (result.error === 'invalid_token' || result.error === 'expired_token')) {
      this.accessToken = null;
      return this.call(endpoint, data);
    }

    return result;
  }

  async getCustomerByEmail(email: string) {
    const result = await this.call('customers/getByEmail', { email });
    return result.length > 0 ? result[0] : null;
  }

  async upsertCustomer(customerData: { email: string; name: string; vat?: string; address?: string; zipCode?: string; city?: string; countryId?: number }) {
    const existing = await this.getCustomerByEmail(customerData.email);
    if (existing) {
      return existing;
    }

    // Insert new customer
    const result = await this.call('customers/insert', {
      vat: customerData.vat || '999999990',
      name: customerData.name,
      email: customerData.email,
      address: customerData.address || 'Nomadly Subscriber',
      zip_code: customerData.zipCode || '1000-001',
      city: customerData.city || 'Lisboa',
      country_id: customerData.countryId || this.getMoloniCountryId('PT'),
      language_id: 1, 
      maturity_date_id: 1, // Ready cash
      payment_method_id: 1, // Cash/Standard
      delivery_method_id: 1,
      payment_condition_id: 1,
    });

    if (result.error) {
      throw new Error(`Failed to create Moloni customer: ${JSON.stringify(result.error)}`);
    }

    return result;
  }

  private getMoloniCountryId(countryCode: string): number {
    const mapping: Record<string, number> = {
      'PT': 1, 'ES': 2, 'FR': 3, 'DE': 4, 'GB': 5, 'IT': 6, 'BE': 7, 'NL': 8, 'BR': 9, 'US': 10, 'LU': 11, 'IE': 12
    };
    return mapping[countryCode] || 1; // Default to PT if unknown
  }

  private getTaxSettings(countryCode: string, isB2B: boolean): { taxId: number; exemptionReason: string; value: number } {
    const euVatRates: Record<string, number> = {
      'AT': 20, 'BE': 21, 'BG': 20, 'CY': 19, 'CZ': 21, 'DE': 19, 'DK': 25, 'EE': 22, 'EL': 24, 'ES': 21,
      'FI': 24, 'FR': 20, 'HR': 25, 'HU': 27, 'IE': 23, 'IT': 22, 'LT': 21, 'LU': 17, 'LV': 21, 'MT': 18,
      'NL': 21, 'PL': 23, 'RO': 19, 'SE': 25, 'SI': 22, 'SK': 20
    };

    // 1. Portugal (Local)
    if (countryCode === 'PT') {
      return { taxId: 1, exemptionReason: '', value: 23 }; // ID 1 = 23% standard in PT
    }

    // 2. B2B EU (Reverse Charge)
    if (isB2B && euVatRates[countryCode]) {
      return { taxId: 0, exemptionReason: 'M16', value: 0 }; // M16 = Isenção IVA – art. 14.º RITI (Intracomunitaria)
    }

    // 3. B2C EU (OSS - One Stop Shop)
    if (euVatRates[countryCode]) {
      // In a real scenario, you'd have specific tax_ids in Moloni for each OSS country
      // For now, we assume a generic OSS tax ID or create one per call if needed
      // Most Moloni accounts use a dedicated "OSS" tax ID
      return { taxId: 100, exemptionReason: '', value: euVatRates[countryCode] }; 
    }

    // 4. Outside EU (Export)
    return { taxId: 0, exemptionReason: 'M10', value: 0 }; // M10 = Isenção IVA – art. 14.º (Exportação)
  }

  async createSubscriptionInvoice(customerId: number, amount: number, stripeInvoiceId: string, options: { countryCode: string; isB2B: boolean }) {
    const { taxId, exemptionReason, value: vatRate } = this.getTaxSettings(options.countryCode, options.isB2B);

    // Calculate net price from gross (amount is TTC, e.g., 39.00)
    // formula: Net = Gross / (1 + rate/100)
    const netPrice = amount / (1 + (vatRate / 100));

    const documentData: any = {
      customer_id: customerId,
      document_set_id: 1,
      date: new Date().toISOString().split('T')[0],
      expiration_date: new Date().toISOString().split('T')[0],
      your_reference: stripeInvoiceId,
      products: [
        {
          product_id: 1,
          name: 'Abonnement Nomadly',
          qty: 1,
          price: netPrice,
          exemption_reason: exemptionReason,
          taxes: taxId > 0 ? [
            {
              tax_id: taxId,
              value: netPrice, // base for tax
              order: 1,
              cumulative: 0,
            }
          ] : []
        }
      ]
    };

    const document = await this.call('documents/insert', documentData);

    if (document.error) {
      throw new Error(`Failed to create Moloni invoice: ${JSON.stringify(document.error)}`);
    }

    const documentId = document.document_id;
    
    // 2. Finalize (certify) the document
    await this.call('documents/update', {
      document_id: documentId,
      status: 1 // 1 = Finalized/Certified
    });

    // 3. Send by email
    await this.call('documents/emailSend', {
      document_id: documentId,
      email: '', 
      message: 'Voici votre facture pour votre abonnement Nomadly.',
    });

    return document;
  }
}
