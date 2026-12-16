/**
 * Identité Nomadly 2027, entièrement vectorielle et dessinée en code.
 * Symbole : un chemin qui dessine un N entre deux falaises, soleil terracotta.
 * Personnages : Noma et sa maman en marche, illustration éditoriale voyage,
 * corps entiers, sacs à dos, chapeaux, palette sable / océan / terracotta /
 * vert profond. Aucune mascotte ronde, aucun rendu emoji.
 */

export function NomadlyMark({ className = 'h-11 w-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 96" className={className} role="img" aria-label="Symbole Nomadly">
      <rect x="2" y="2" width="92" height="92" rx="24" fill="#0e3a45" />
      <circle cx="68" cy="26" r="10" fill="#e9b44c" />
      <path d="M14 78 L34 30 L52 62 L64 40 L82 78 Z" fill="#174f3a" />
      <path d="M14 78 L34 30 L52 62 L64 40 L82 78" fill="none" stroke="#f7f1e5" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M22 84 C36 74 48 84 62 76 C70 71 76 74 84 70" fill="none" stroke="#c75b39" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 9" />
    </svg>
  );
}

export function Logo2027({ clair = false }: { clair?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <NomadlyMark />
      <span className="leading-none">
        <span className={`block font-display text-[28px] font-bold tracking-tight ${clair ? 'text-[#f7f1e5]' : 'text-[#14231d]'}`}>
          nomadly<span className="text-[#c75b39]">.</span>
        </span>
        <span className={`mt-1 hidden text-[11px] sm:block font-bold uppercase tracking-[0.22em] ${clair ? 'text-[#efe0c8]' : 'text-[#5d6d63]'}`}>
          Voyages en famille
        </span>
      </span>
    </span>
  );
}

/** Noma, petite fille qui organise le voyage avec ses parents, en marche sur un chemin côtier de l'Algarve. */
export function NomaFamily({ className = 'w-full' }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 540" className={className} role="img" aria-label="Noma, petite fille voyageuse, en marche sur un chemin côtier avec ses parents, sacs à dos et chapeaux">
      {/* Arche éditoriale */}
      <path d="M40 540 L40 190 C40 80 150 16 320 16 C490 16 600 80 600 190 L600 540 Z" fill="#efe0c8" />
      <circle cx="492" cy="118" r="44" fill="#e9b44c" />
      <circle cx="492" cy="118" r="62" fill="none" stroke="#e9b44c" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
      {/* Mer */}
      <path d="M40 300 C140 268 220 318 320 292 C430 264 510 312 600 284 L600 540 L40 540 Z" fill="#c4ddd6" />
      <path d="M70 348 C130 330 180 356 240 342 M360 330 C430 312 500 340 570 324 M110 402 C180 384 250 408 320 394" fill="none" stroke="#0e3a45" opacity="0.35" strokeWidth="6" strokeLinecap="round" />
      {/* Falaises terracotta */}
      <path d="M40 540 L40 372 L150 318 L238 392 L286 540 Z" fill="#e3c298" />
      <path d="M600 540 L600 386 L512 330 L438 404 L404 540 Z" fill="#d9b98c" />
      <path d="M40 430 L150 382 L226 440 M600 448 L512 396 L452 448" fill="none" stroke="#b98d5f" strokeWidth="7" strokeLinecap="round" />
      {/* Chemin de sable */}
      <path d="M252 540 C286 470 300 430 322 388 C340 354 366 336 398 330 L438 404 C402 414 376 438 358 478 C344 508 338 524 336 540 Z" fill="#f7f1e5" />
      <path d="M322 520 C338 472 356 430 392 398" fill="none" stroke="#c75b39" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 14" />
      {/* Ombres longues */}
      <ellipse cx="318" cy="508" rx="92" ry="14" fill="#0a2c35" opacity="0.35" />
      <ellipse cx="438" cy="500" rx="58" ry="10" fill="#0a2c35" opacity="0.35" />


      {/* ===== Papa, en arrière-plan ===== */}
      <g opacity="0.96">
        <path d="M196 398 L176 472 L194 478 L214 414 Z" fill="#5d6d63" />
        <path d="M170 472 L198 472 L204 486 L166 486 Z" fill="#14231d" />
        <path d="M222 402 L246 460 L262 452 L238 394 Z" fill="#4c5c52" />
        <path d="M240 456 L270 444 L278 458 L246 472 Z" fill="#14231d" />
        <path d="M162 268 C146 268 136 282 138 304 L142 362 C144 380 156 390 172 388 L186 386 L184 276 Z" fill="#0e3a45" />
        <rect x="148" y="306" width="34" height="28" rx="9" fill="#155263" />
        <path d="M188 252 C208 242 230 248 238 270 L244 392 C245 412 232 424 214 424 L198 424 C184 424 178 414 179 396 L184 280 C185 266 185 258 188 252 Z" fill="#e9b44c" />
        <path d="M212 256 L216 420" stroke="#c98f2b" strokeWidth="6" strokeLinecap="round" />
        <path d="M236 286 C258 304 272 324 280 348 L264 358 C256 338 244 322 228 308 Z" fill="#e9b44c" />
        <circle cx="274" cy="354" r="10" fill="#7a4b2e" />
        <rect x="202" y="226" width="19" height="28" rx="8" fill="#7a4b2e" />
        <circle cx="212" cy="204" r="32" fill="#8a5a3b" />
        <path d="M182 200 C182 172 198 156 218 158 C238 160 246 176 242 194 C232 180 218 174 204 180 C192 184 185 192 182 200 Z" fill="#1f1712" />
        <path d="M196 226 C206 236 222 236 232 224 C230 242 220 250 212 250 C204 250 197 240 196 226 Z" fill="#1f1712" />
        <path d="M180 176 C202 156 234 156 252 174 C230 186 198 186 180 176 Z" fill="#174f3a" />
        <circle cx="228" cy="206" r="4" fill="#14231d" />
      </g>

      {/* ===== Maman ===== */}
      <g>
        {/* jambe arrière */}
        <path d="M306 402 L282 478 L300 484 L326 420 Z" fill="#0e3a45" />
        <path d="M276 478 L306 478 L312 492 L272 492 Z" fill="#14231d" />
        {/* jambe avant */}
        <path d="M330 406 L356 468 L374 460 L348 398 Z" fill="#174f3a" />
        <path d="M350 464 L382 452 L390 466 L356 480 Z" fill="#14231d" />
        {/* sac à dos terracotta */}
        <path d="M262 262 C244 262 232 278 234 302 L240 368 C242 388 256 398 274 396 L292 394 L288 268 Z" fill="#c75b39" />
        <rect x="242" y="300" width="42" height="34" rx="10" fill="#a84a2e" />
        <path d="M252 262 C262 240 282 232 296 244" fill="none" stroke="#8f3d25" strokeWidth="9" strokeLinecap="round" />
        {/* manteau vert profond */}
        <path d="M292 248 C314 236 340 244 348 268 L356 398 C358 420 342 432 320 432 L300 432 C282 432 274 420 276 400 L284 276 C285 262 286 254 292 248 Z" fill="#174f3a" />
        <path d="M316 252 L322 428" stroke="#0f3d2c" strokeWidth="6" strokeLinecap="round" />
        <circle cx="330" cy="300" r="5" fill="#e9b44c" />
        <circle cx="332" cy="340" r="5" fill="#e9b44c" />
        {/* bras qui tient la main de Noma */}
        <path d="M344 282 C374 306 392 332 402 362 L386 374 C374 348 358 326 336 308 Z" fill="#174f3a" />
        <circle cx="396" cy="370" r="11" fill="#b97a56" />
        {/* cou et tête, profil doux */}
        <rect x="308" y="222" width="20" height="30" rx="8" fill="#b97a56" />
        <circle cx="320" cy="200" r="34" fill="#c98a63" />
        <path d="M288 196 C286 164 306 146 330 150 C352 154 360 172 354 192 C342 176 326 170 310 176 C298 180 291 188 288 196 Z" fill="#2b211c" />
        <circle cx="290" cy="162" r="15" fill="#2b211c" />
        {/* chapeau de paille */}
        <path d="M282 168 C306 146 342 146 362 166 C340 178 304 178 282 168 Z" fill="#e9b44c" />
        <path d="M300 158 C312 138 338 138 348 156 C332 164 314 164 300 158 Z" fill="#d99a35" />
        <circle cx="336" cy="202" r="4" fill="#14231d" />
        <path d="M338 218 C344 222 350 220 354 215" fill="none" stroke="#14231d" strokeWidth="4" strokeLinecap="round" />
        <circle cx="326" cy="216" r="7" fill="#c75b39" opacity="0.45" />
        {/* foulard */}
        <path d="M300 240 C316 252 336 252 350 240 L344 262 C330 270 314 270 304 260 Z" fill="#e9b44c" />
      </g>

      {/* ===== Noma ===== */}
      <g>
        {/* jambes en marche */}
        <path d="M428 414 L408 476 L426 482 L444 428 Z" fill="#0e3a45" />
        <path d="M402 476 L430 476 L436 490 L398 490 Z" fill="#c75b39" />
        <path d="M448 416 L472 464 L488 454 L464 406 Z" fill="#155263" />
        <path d="M466 460 L494 448 L502 462 L472 476 Z" fill="#c75b39" />
        {/* sac à dos moutarde */}
        <path d="M402 322 C388 322 378 336 380 354 L384 402 C386 416 396 424 410 422 L422 420 L420 330 Z" fill="#e9b44c" />
        <rect x="388" y="356" width="30" height="26" rx="8" fill="#d99a35" />
        <path d="M398 322 C406 306 422 300 434 310" fill="none" stroke="#b97a1e" strokeWidth="7" strokeLinecap="round" />
        {/* salopette océan, t-shirt crème */}
        <path d="M422 316 C440 306 460 312 466 330 L472 414 C473 430 462 440 446 440 L432 440 C418 440 412 430 413 416 L416 336 C417 326 418 320 422 316 Z" fill="#155263" />
        <path d="M424 318 L464 318 L466 352 L422 352 Z" fill="#f7f1e5" />
        <rect x="430" y="368" width="28" height="24" rx="6" fill="#0e3a45" />
        <circle cx="444" cy="380" r="6" fill="#e9b44c" />
        {/* bras levé vers maman */}
        <path d="M424 332 C410 348 402 360 396 370 L410 382 C416 370 424 358 434 348 Z" fill="#f7f1e5" />
        {/* bras libre qui balance */}
        <path d="M464 336 C482 354 490 374 492 394 L476 400 C472 382 464 366 452 352 Z" fill="#f7f1e5" />
        <circle cx="484" cy="398" r="9" fill="#8a5a3b" />
        {/* tête */}
        <rect x="436" y="292" width="16" height="24" rx="7" fill="#8a5a3b" />
        <circle cx="444" cy="272" r="28" fill="#9c6a45" />
        <path d="M418 268 C416 242 432 228 450 230 C468 232 476 246 472 264 C462 250 448 244 436 250 C426 254 420 260 418 268 Z" fill="#1f1712" />
        {/* casquette terracotta */}
        <path d="M420 246 C436 228 462 228 474 244 C456 254 434 254 420 246 Z" fill="#c75b39" />
        <path d="M468 240 C484 238 496 244 500 254 C488 258 474 254 466 248 Z" fill="#a84a2e" />
        <circle cx="458" cy="274" r="3.5" fill="#14231d" />
        <path d="M458 288 C464 292 470 290 474 285" fill="none" stroke="#14231d" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="448" cy="287" r="6" fill="#c75b39" opacity="0.5" />
      </g>

      {/* Oiseaux */}
      <path d="M132 150 C142 140 154 140 162 150 C170 140 182 140 192 150 M196 108 C204 100 214 100 220 108 C226 100 236 100 244 108" fill="none" stroke="#0e3a45" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

/** Noma seule, petit format pour la mission enfants. */
export function NomaSolo({ className = 'h-24 w-24' }: { className?: string }) {
  return (
    <svg viewBox="360 210 170 300" className={className} role="img" aria-label="Noma avec son sac à dos et sa casquette">
      <path d="M428 414 L408 476 L426 482 L444 428 Z" fill="#0e3a45" />
      <path d="M402 476 L430 476 L436 490 L398 490 Z" fill="#c75b39" />
      <path d="M448 416 L472 464 L488 454 L464 406 Z" fill="#155263" />
      <path d="M466 460 L494 448 L502 462 L472 476 Z" fill="#c75b39" />
      <path d="M402 322 C388 322 378 336 380 354 L384 402 C386 416 396 424 410 422 L422 420 L420 330 Z" fill="#e9b44c" />
      <rect x="388" y="356" width="30" height="26" rx="8" fill="#d99a35" />
      <path d="M422 316 C440 306 460 312 466 330 L472 414 C473 430 462 440 446 440 L432 440 C418 440 412 430 413 416 L416 336 C417 326 418 320 422 316 Z" fill="#155263" />
      <path d="M424 318 L464 318 L466 352 L422 352 Z" fill="#f7f1e5" />
      <rect x="430" y="368" width="28" height="24" rx="6" fill="#0e3a45" />
      <circle cx="444" cy="380" r="6" fill="#e9b44c" />
      <path d="M464 336 C482 354 490 374 492 394 L476 400 C472 382 464 366 452 352 Z" fill="#f7f1e5" />
      <circle cx="484" cy="398" r="9" fill="#8a5a3b" />
      <rect x="436" y="292" width="16" height="24" rx="7" fill="#8a5a3b" />
      <circle cx="444" cy="272" r="28" fill="#9c6a45" />
      <path d="M418 268 C416 242 432 228 450 230 C468 232 476 246 472 264 C462 250 448 244 436 250 C426 254 420 260 418 268 Z" fill="#1f1712" />
      <path d="M420 246 C436 228 462 228 474 244 C456 254 434 254 420 246 Z" fill="#c75b39" />
      <path d="M468 240 C484 238 496 244 500 254 C488 258 474 254 466 248 Z" fill="#a84a2e" />
      <circle cx="458" cy="274" r="3.5" fill="#14231d" />
      <path d="M458 288 C464 292 470 290 474 285" fill="none" stroke="#14231d" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="448" cy="287" r="6" fill="#c75b39" opacity="0.5" />
    </svg>
  );
}
