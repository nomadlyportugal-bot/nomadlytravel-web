import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function BetaForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState('');
  const [envoye, setEnvoye] = useState(false);
  return (
    <div>
      {envoye ? (
        <p className="rounded-2xl bg-[#dce8dd] p-4 font-semibold text-[#174f3a]" role="status">
          Merci. Aperçu seulement : aucun e-mail n'a été envoyé ni enregistré. Le branchement réel de la bêta reste à décider.
        </p>
      ) : (
        <form
          onSubmit={(e) => { e.preventDefault(); if (email.includes('@')) setEnvoye(true); }}
          className={compact ? 'flex flex-col sm:flex-row gap-3' : 'flex flex-col gap-3 max-w-md'}
        >
          <label className="sr-only" htmlFor={compact ? 'beta-email-compact' : 'beta-email'}>Ton e-mail pour la bêta</label>
          <Input
            id={compact ? 'beta-email-compact' : 'beta-email'}
            type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="ton@email.fr" maxLength={120} autoComplete="email"
            className="min-h-[56px] rounded-2xl bg-white text-base"
          />
          <Button type="submit" className="min-h-[56px] rounded-2xl bg-[#174f3a] px-7 text-base font-bold text-white hover:bg-[#0f3d2c]">
            Rejoindre la bêta gratuite
          </Button>
        </form>
      )}
      <p className="mt-3 text-sm text-[#5d6d63]">Gratuit, sans compte pour essayer. Enfants jamais visibles, aucun contact inconnu.</p>
    </div>
  );
}
