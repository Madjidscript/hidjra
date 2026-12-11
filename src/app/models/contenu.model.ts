/** Une formule de pèlerinage (Standard, Confort, VIP). */
export interface Formule {
  nom: string;
  accroche: string;
  image: string;
  chambres: number[];
  vedette?: boolean;
  lien: string;
  /** Prix « à partir de », en francs CFA (absent : pas de prix affiché). */
  prix?: number | null;
}

/** Une étape du parcours du pèlerin, de la préinscription au retour. */
export interface Etape {
  numero: string;
  titre: string;
  texte: string;
}

/** Une prestation incluse (billet, visa, hébergement...). */
export interface Prestation {
  icone: string;
  libelle: string;
}

/** Une édition passée, avec sa galerie sur le site actuel. */
export interface Edition {
  titre: string;
  lieu: string;
  image: string;
  lien: string;
}

/** Un article du blog de l'agence. */
export interface Article {
  titre: string;
  jour: string;
  mois: string;
  image: string;
  lien: string;
}

/** Un service de la billetterie. */
export interface ServiceVoyage {
  titre: string;
  texte: string;
  image: string;
}
