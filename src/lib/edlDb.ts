// Service de base de données locale (Offline-First) pour l'application d'États des Lieux (EDL)
// Utilise IndexedDB pour un stockage robuste et sans limite de taille (idéal sur mobile)

export interface EDLReport {
  id: string;
  type: 'entrée' | 'sortie';
  category: 'voiture' | 'van' | 'appartement' | 'materiel' | 'outil';
  title: string;
  ref: string; // ex: Immatriculation, Adresse, S/N
  status: 'wip' | 'signed';
  date: string;
  proprietor: {
    name: string;
    email: string;
    phone: string;
    signature?: string; // base64
  };
  renter: {
    name: string;
    email: string;
    phone: string;
    signature?: string; // base64
  };
  checklist: Array<{
    id: string;
    name: string;
    section: string;
    state: 'B' | 'U' | 'D' | null; // B: Bon, U: Usure, D: Dégradé
    photo?: string; // base64 ou chemin local Capacitor
    note?: string;
  }>;
  counters: {
    km?: number;
    fuel?: string; // ex: "6/8"
    battery?: number; // %
    waterClean?: number; // %
    waterDirty?: number; // %
    documents?: Record<string, boolean>;
    custom?: Record<string, string>;
  };
  auditTrail: {
    createdAt: string;
    signedAt?: string;
    deviceName?: string;
    ip?: string;
    gps?: string;
    hash?: string; // Hash SHA-256 du document final pour scellement
  };
}

export interface EDLTemplate {
  id: string;
  category: 'voiture' | 'van' | 'appartement' | 'materiel' | 'outil';
  title: string;
  sections: Array<{
    name: string;
    items: string[];
  }>;
  hasCounters: boolean;
}

// Données de démarrage par défaut pour les catégories
export const DEFAULT_TEMPLATES: EDLTemplate[] = [
  {
    id: 'tpl-voiture',
    category: 'voiture',
    title: 'Voiture Standard',
    hasCounters: true,
    sections: [
      { name: 'Extérieur', items: ['Carrosserie', 'Pare-brise & Vitrages', 'Pneus & Jantes', 'Optiques & Phares'] },
      { name: 'Intérieur', items: ['Propreté générale', 'Sièges & Moquette', 'Tableau de bord & Commandes', 'Climatisation & Chauffage'] },
      { name: 'Technique', items: ['Niveaux (Huile/Eau)', 'Triangle & Gilet', 'Roue de secours / Kit crevaison'] }
    ]
  },
  {
    id: 'tpl-van',
    category: 'van',
    title: 'Camping-car & Van',
    hasCounters: true,
    sections: [
      { name: 'Porteur (Véhicule)', items: ['Carrosserie', 'Pare-brise & Rétroviseurs', 'Pneus', 'Moteur & Niveaux'] },
      { name: 'Habitation (Cellule)', items: ['Propreté cellule', 'Mobilier & Verrous', 'Baies & Lanterneaux', 'Lits & Sellerie'] },
      { name: 'Équipements techniques', items: ['Chauffage & Eau chaude', 'Réfrigérateur (12V/220V/Gaz)', 'Plaques de cuisson', 'Pompe à eau', 'Batterie cellule'] },
      { name: 'Accessoires fournis', items: ['Câble 220V', 'Tuyau d\'eau', 'Cales de niveau', 'Vaisselle (Kit cuisine)', 'Table & Chaises camping'] }
    ]
  },
  {
    id: 'tpl-appartement',
    category: 'appartement',
    title: 'Appartement / Studio',
    hasCounters: true,
    sections: [
      { name: 'Entrée', items: ['Porte de sécurité', 'Serrure & Clés', 'Murs & Plafonds', 'Sols', 'Luminaires & Interrupteurs'] },
      { name: 'Pièce principale', items: ['Sols & Plinthes', 'Murs & Peinture', 'Fenêtres & Volets', 'Radiateur / Clim', 'Prises électriques'] },
      { name: 'Cuisine', items: ['Évier & Robinetterie', 'Plaques & Hotte', 'Four / Micro-ondes', 'Meubles de rangement', 'Propreté générale'] },
      { name: 'Salle d\'eau & WC', items: ['Douche ou Baignoire', 'Lavabo & Vasque', 'VMC & Aération', 'Cuvette WC', 'Production d\'eau chaude'] }
    ]
  },
  {
    id: 'tpl-materiel',
    category: 'materiel',
    title: 'Matériel High-Tech',
    hasCounters: false,
    sections: [
      { name: 'Appareil', items: ['État général', 'Écran / Objectif', 'Boutons & Molettes', 'Trappes & Connecteurs'] },
      { name: 'Accessoires', items: ['Batteries chargées', 'Chargeur secteur', 'Câbles de connexion', 'Sacoche de transport', 'Cartes mémoire'] }
    ]
  },
  {
    id: 'tpl-outil',
    category: 'outil',
    title: 'Outils & Outillage',
    hasCounters: false,
    sections: [
      { name: 'Machine', items: ['État mécanique', 'Câble d\'alimentation / Batterie', 'Bouton Marche/Arrêt', 'Carters de protection'] },
      { name: 'Accessoires fournis', items: ['Clés de serrage', 'Forets / Lames / Buses', 'Mallette de rangement'] }
    ]
  }
];

class EDLDatabase {
  private dbName = 'edl_universal_db';
  private dbVersion = 1;

  constructor() {
    this.initDatabase();
  }

  private initDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      request.onupgradeneeded = (event) => {
        const db = request.result;
        if (!db.objectStoreNames.contains('reports')) {
          db.createObjectStore('reports', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('templates')) {
          db.createObjectStore('templates', { keyPath: 'id' });
        }
        
        // Initialiser les templates par défaut
        const transaction = request.transaction;
        if (transaction) {
          const store = transaction.objectStore('templates');
          DEFAULT_TEMPLATES.forEach(tpl => store.put(tpl));
        }
      };
    });
  }

  // --- ACTIONS RAPPORTS (EDL) ---

  public async getReports(): Promise<EDLReport[]> {
    const db = await this.initDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('reports', 'readonly');
      const store = transaction.objectStore('reports');
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  public async getReport(id: string): Promise<EDLReport | null> {
    const db = await this.initDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('reports', 'readonly');
      const store = transaction.objectStore('reports');
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  public async saveReport(report: EDLReport): Promise<void> {
    const db = await this.initDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('reports', 'readwrite');
      const store = transaction.objectStore('reports');
      const request = store.put(report);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  public async deleteReport(id: string): Promise<void> {
    const db = await this.initDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('reports', 'readwrite');
      const store = transaction.objectStore('reports');
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // --- ACTIONS MODÈLES (TEMPLATES) ---

  public async getTemplates(): Promise<EDLTemplate[]> {
    const db = await this.initDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('templates', 'readonly');
      const store = transaction.objectStore('templates');
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  public async saveTemplate(template: EDLTemplate): Promise<void> {
    const db = await this.initDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('templates', 'readwrite');
      const store = transaction.objectStore('templates');
      const request = store.put(template);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // --- MONÉTISATION & ACQUISITION (PREMIUM) ---

  // Freemium : Vérifier si l'utilisateur est Premium ou s'il a encore des crédits gratuits
  public async getPremiumStatus(): Promise<{ isPremium: boolean; edlRemaining: number }> {
    const isUnlocked = localStorage.getItem('edl_premium_unlocked') === 'true';
    if (isUnlocked) {
      return { isPremium: true, edlRemaining: 9999 };
    }

    const reports = await this.getReports();
    const count = reports.length;
    const remaining = Math.max(0, 2 - count);

    return { isPremium: false, edlRemaining: remaining };
  }

  public async unlockPremium(): Promise<void> {
    localStorage.setItem('edl_premium_unlocked', 'true');
  }

  public async lockPremium(): Promise<void> {
    localStorage.removeItem('edl_premium_unlocked');
  }
}

export const edlDb = new EDLDatabase();
