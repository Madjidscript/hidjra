/**
 * Définition des trois formulaires de l'agence (mêmes champs que sur le site actuel).
 * Le composant InscriptionComponent les affiche en étapes : ajouter un champ ici suffit.
 */

export type TypeChamp = 'texte' | 'date' | 'tel' | 'email' | 'choix' | 'cases' | 'zone';

export interface Champ {
  cle: string;
  libelle: string;
  type: TypeChamp;
  options?: string[];
  requis?: boolean;
  /** Occupe toute la largeur de la grille (sinon : une demi-colonne). */
  large?: boolean;
  autocomplete?: string;
  /** N'apparaît que si le champ `si.cle` vaut (ou contient) `si.valeur`. */
  si?: { cle: string; valeur: string };
  /** La date doit être postérieure (ou égale) à celle de ce champ. */
  apres?: string;
}

export interface EtapeFormulaire {
  titre: string;
  icone: string;
  champs: Champ[];
}

export interface DefinitionFormulaire {
  cle: 'hadj' | 'oumra' | 'billet';
  surtitre: string;
  titre: string;
  accent: string;
  texte: string;
  image: string;
  arabe: string;
  /** Objet du message envoyé à l'agence. */
  objet: string;
  etapes: EtapeFormulaire[];
  /** « À préparer » : rappel affiché à côté du formulaire (Hadj et Oumra : la liste des documents réglée dans l’administration). */
  aPreparer: string[];
}

const identite = (avecNaissance: boolean): Champ[] => [
  { cle: 'nom', libelle: 'Nom', type: 'texte', requis: true, autocomplete: 'family-name' },
  { cle: 'prenoms', libelle: 'Prénoms', type: 'texte', requis: true, autocomplete: 'given-name' },
  ...(avecNaissance
    ? ([
        { cle: 'naissance', libelle: 'Date de naissance', type: 'date', requis: true, autocomplete: 'bday' },
        { cle: 'lieuNaissance', libelle: 'Lieu de naissance', type: 'texte', requis: true },
      ] as Champ[])
    : []),
  { cle: 'sexe', libelle: 'Sexe', type: 'choix', options: ['Masculin', 'Féminin'], requis: true, large: true },
  { cle: 'nationalite', libelle: 'Nationalité', type: 'texte', requis: true, autocomplete: 'country-name' },
];

const coordonnees: Champ[] = [
  { cle: 'profession', libelle: 'Profession', type: 'texte', requis: true, autocomplete: 'organization-title' },
  { cle: 'telephone', libelle: 'Téléphone', type: 'tel', requis: true, autocomplete: 'tel' },
  { cle: 'adresse', libelle: 'Adresse complète', type: 'texte', requis: true, large: true, autocomplete: 'street-address' },
  { cle: 'ville', libelle: 'Commune / Ville', type: 'texte', requis: true, autocomplete: 'address-level2' },
];

const passeport: Champ[] = [
  { cle: 'passeportAJour', libelle: 'Passeport ivoirien à jour', type: 'choix', options: ['Oui', 'Non'], requis: true, large: true },
  { cle: 'delivrance', libelle: 'Date de délivrance', type: 'date', requis: true, si: { cle: 'passeportAJour', valeur: 'Oui' } },
  { cle: 'expiration', libelle: 'Date d’expiration', type: 'date', requis: true, apres: 'delivrance', si: { cle: 'passeportAJour', valeur: 'Oui' } },
];

export const FORMULAIRES: Record<DefinitionFormulaire['cle'], DefinitionFormulaire> = {
  hadj: {
    cle: 'hadj',
    surtitre: 'Préinscription · Hadj {annee}',
    titre: 'Réservez votre',
    accent: 'place.',
    texte: 'Quatre étapes, quelques minutes : un conseiller vous rappelle ensuite pour finaliser votre dossier.',
    image: 'images/hadj-2024.jpg',
    arabe: 'لبيك اللهم لبيك',
    objet: 'Préinscription Hadj {annee}',
    etapes: [
      { titre: 'Identité', icone: 'document', champs: identite(true) },
      { titre: 'Coordonnées', icone: 'telephone', champs: coordonnees },
      {
        titre: 'Passeport et santé',
        icone: 'sante',
        champs: [
          ...passeport,
          {
            cle: 'antecedents',
            libelle: 'Antécédents médicaux',
            type: 'cases',
            options: ['Diabète', 'Hypertension', 'Asthme', 'Autres'],
            large: true,
          },
          { cle: 'antecedentsDetail', libelle: 'Précisez', type: 'zone', large: true, si: { cle: 'antecedents', valeur: 'Autres' } },
        ],
      },
    ],
    aPreparer: [
      'Passeport valide au moins un an',
      '6 photos d’identité',
      'Certificat de résidence',
      'Carnet de vaccination',
    ],
  },
  oumra: {
    cle: 'oumra',
    surtitre: 'Inscription · Oumra',
    titre: 'Votre Oumra',
    accent: 'commence ici.',
    texte: 'Renseignez vos informations : notre équipe vous recontacte pour la date de départ et la formule.',
    image: 'images/oumra-2024.jpg',
    arabe: 'عمرة مقبولة',
    objet: 'Inscription Oumra',
    etapes: [
      { titre: 'Identité', icone: 'document', champs: identite(false) },
      { titre: 'Coordonnées', icone: 'telephone', champs: coordonnees },
      { titre: 'Passeport', icone: 'visa', champs: passeport },
    ],
    aPreparer: ['Passeport valide au moins un an', '01 photo d’identité', 'Carnet de vaccination'],
  },
  billet: {
    cle: 'billet',
    surtitre: 'Réservation · Billetterie',
    titre: 'Votre billet,',
    accent: 'au meilleur tarif.',
    texte: 'Indiquez votre trajet et vos dates : nous vous envoyons les meilleures options disponibles.',
    image: 'images/billet-avion.jpg',
    arabe: 'رحلة سعيدة',
    objet: 'Réservation de billet d’avion',
    etapes: [
      {
        titre: 'Voyageur',
        icone: 'document',
        champs: [
          { cle: 'nomComplet', libelle: 'Nom et prénoms', type: 'texte', requis: true, large: true, autocomplete: 'name' },
          { cle: 'email', libelle: 'E-mail', type: 'email', requis: true, autocomplete: 'email' },
          { cle: 'telephone', libelle: 'Téléphone', type: 'tel', requis: true, autocomplete: 'tel' },
          { cle: 'passeport', libelle: 'Numéro de passeport', type: 'texte', requis: true },
        ],
      },
      {
        titre: 'Votre vol',
        icone: 'avion',
        champs: [
          { cle: 'trajet', libelle: 'Type de trajet', type: 'choix', options: ['Aller-retour', 'Aller simple'], requis: true, large: true },
          { cle: 'de', libelle: 'De (ville de départ)', type: 'texte', requis: true },
          { cle: 'vers', libelle: 'Vers (destination)', type: 'texte', requis: true },
          { cle: 'depart', libelle: 'Date de départ', type: 'date', requis: true },
          { cle: 'retour', libelle: 'Date de retour', type: 'date', requis: true, apres: 'depart', si: { cle: 'trajet', valeur: 'Aller-retour' } },
        ],
      },
    ],
    aPreparer: ['Votre passeport', 'Vos dates de voyage', 'Un numéro joignable sur WhatsApp'],
  },
};
