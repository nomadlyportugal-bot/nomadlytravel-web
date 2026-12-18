import { Link } from 'react-router-dom';

export default function AccesVoyageurs({ compact = false }: { compact?: boolean }) {
  return (
    <div>
      <div className={compact ? 'flex flex-col gap-3 sm:flex-row' : 'flex max-w-md flex-col gap-3'}>
        <Link
          to="/inscription"
          className="inline-flex min-h-[56px] items-center justify-center rounded-2xl bg-[#174f3a] px-7 text-center text-base font-bold text-white hover:bg-[#0f3d2c]"
        >
          Créer mon compte gratuit
        </Link>
        <Link
          to="/preparer"
          className="inline-flex min-h-[56px] items-center justify-center rounded-2xl border-2 border-[#174f3a] bg-white px-7 text-center text-base font-bold text-[#174f3a] hover:bg-[#dce8dd]"
        >
          Préparer mon voyage
        </Link>
      </div>
      <p className="mt-3 text-sm text-[#5d6d63]">
        Prépare sans compte, enregistré sur cet appareil, ou crée ton compte gratuit pour sauvegarder ton voyage,
        le retrouver sur tes autres appareils et le partager avec les autres voyageurs.
      </p>
    </div>
  );
}
