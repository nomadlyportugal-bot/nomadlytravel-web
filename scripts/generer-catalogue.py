#!/usr/bin/env python3
"""Génère src/data/catalogue.ts depuis la base Excel Nomadly (461 lignes).
Fusionne le doublon exact « Drap de sac » (N257/N270) en une entrée.
Classification lot 1 : portée structurée, public (adulte/petit/adolescent/
bébé/chien/chat), conditions saison. Aucune donnée budget (hors lot).
Usage : python3 scripts/generer-catalogue.py [chemin.xlsx]
"""
import json
import sys
from pathlib import Path

import openpyxl

src = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / "workspace/user/files/Listes_de_voyage_Nomadly.xlsx"
ws = openpyxl.load_workbook(src, data_only=True)["Base Nomadly"]
rows = [r for r in ws.iter_rows(min_row=2, values_only=True) if r[0]]
assert len(rows) == 461, len(rows)

ADULTE = {"N004", "N021", "N058", "N059", "N073", "N139", "N153", "N154", "N338"}
PETIT = {"N350", "N351", "N352", "N360", "N371", "N372", "N373"}
ADO = {"N357", "N369", "N370"}
CHIEN = {"N387", "N390", "N393", "N394", "N421", "N436", "N437", "N438", "N439",
         "N441", "N442", "N443", "N444", "N450", "N451"}
CHAT = {"N449"}
CHALEUR = {"N116", "N122", "N384"}  # casquette, lunettes, chapeau bébé
FROID = {"N108"}  # polaire : pas en pleine chaleur (règle météo existante)

PRIORITE = {"Indispensable": "indispensable", "Recommandé": "recommande",
            "Selon conditions": "conditions", "Confort": "confort"}

entrees = {}
for id_, cat, label, velo, van, rando, portee, qte, prio, precision in rows:
    modes = "".join(m for m, v in zip("vcr", (velo, van, rando)) if v == "Oui")
    if portee == "À plusieurs seulement":
        scope, public = "commun", "plusieurs"
    elif portee == "Commun":
        scope, public = "commun", "tous"
    elif portee == "Par conducteur":
        scope, public = "adulte", "adulte"
    elif portee == "Bébé":
        scope, public = "bebe", "bebe"
    elif portee == "Par animal":
        scope = "animal"
        public = "chien" if id_ in CHIEN else "chat" if id_ in CHAT else "animal"
    elif portee == "Par enfant":
        scope = "enfant"
        public = "petit" if id_ in PETIT else "adolescent" if id_ in ADO else "enfant"
    elif id_ in ADULTE:
        scope, public = "adulte", "adulte"
    elif id_ == "N315":  # téléphone : adultes et adolescents, pas les petits
        scope, public = "adulte", "adolescent"
    else:
        scope, public = "voyageur", "tous"
    cond = "chaleur" if id_ in CHALEUR else "froid" if id_ in FROID else ""
    e = [id_, cat, label, modes, scope, public, str(qte or "1"), PRIORITE[prio], precision or "", cond]
    if label in entrees:  # doublon exact drap de sac : fusion modes + précisions
        old = entrees[label]
        old[3] = "".join(sorted(set(old[3]) | set(modes), key="vcr".index))
        old[1] = "Couchage et camping"
        old[8] = " ".join(x for x in (old[8], e[8]) if x)
    else:
        entrees[label] = e

liste = sorted(entrees.values(), key=lambda e: e[0])
assert len(liste) == 460, len(liste)
out = Path(__file__).resolve().parent.parent / "src/data/catalogue.ts"
body = ",\n".join(json.dumps(e, ensure_ascii=False) for e in liste)
out.write_text(f"""// Généré par scripts/generer-catalogue.py depuis Listes_de_voyage_Nomadly.xlsx
// Base 461 lignes, doublon « Drap de sac » fusionné : 460 entrées.
// Colonnes : id, catégorie, libellé, modes (v vélo, c camping-car, r randonnée),
// portée, public, quantité de base, priorité, précision, condition saison.
export type Priorite = 'indispensable' | 'recommande' | 'conditions' | 'confort';
export type Portee = 'commun' | 'adulte' | 'voyageur' | 'enfant' | 'bebe' | 'animal';
export interface EntreeCatalogue {{
  id: string; categorie: string; objet: string; modes: string; portee: Portee;
  public: string; quantiteBase: string; priorite: Priorite; precision: string; condition: string;
}}
const BRUT: string[][] = [
{body}
];
export const CATALOGUE: EntreeCatalogue[] = BRUT.map(
  ([id, categorie, objet, modes, portee, pub, quantiteBase, priorite, precision, condition]) => ({{
    id, categorie, objet, modes, portee: portee as Portee, public: pub,
    quantiteBase, priorite: priorite as Priorite, precision, condition,
  }}),
);
""", encoding="utf-8")
print(f"{len(liste)} entrées écrites dans {out}")
