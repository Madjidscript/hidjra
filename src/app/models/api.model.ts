/** Les objets échangés avec le back-end (backend/, Spring Boot). */

export type TypeOffre = 'HADJ' | 'OUMRA';
export type TypeDemande = 'HADJ' | 'OUMRA' | 'BILLET' | 'CONTACT';
export type StatutDemande = 'NOUVELLE' | 'EN_COURS' | 'TRAITEE' | 'ANNULEE';
export type TypeParametre =
  | 'TEXTE'
  | 'TEXTE_LONG'
  | 'LISTE'
  | 'DATE'
  | 'NOMBRE'
  | 'BOOLEEN'
  | 'EMAIL'
  | 'TELEPHONE'
  | 'URL';

export interface FormuleApi {
  id?: number;
  type: TypeOffre;
  nom: string;
  accroche: string | null;
  image: string | null;
  chambres: string | null;
  prix: number | null;
  vedette: boolean;
  ordre: number;
  actif: boolean;
}

export interface ArticleApi {
  id?: number;
  titre: string;
  datePublication: string;
  image: string | null;
  lien: string | null;
  ordre: number;
  actif: boolean;
}

export interface GalerieApi {
  id?: number;
  type: TypeOffre;
  titre: string;
  lieu: string | null;
  image: string | null;
  lien: string | null;
  ordre: number;
  actif: boolean;
}

/** GET /ws/public/site */
export interface SiteApi {
  parametres: Record<string, string>;
  formules: FormuleApi[];
  articles: ArticleApi[];
  galeries: GalerieApi[];
}

export interface ChampEnvoye {
  libelle: string;
  valeur: string;
}

export interface SectionEnvoyee {
  titre: string;
  champs: ChampEnvoye[];
}

/** POST /ws/public/demandes */
export interface DemandeEnvoyee {
  type: TypeDemande;
  nom: string;
  telephone?: string;
  email?: string;
  sections: SectionEnvoyee[];
  resume: string;
  /** Champ piège : toujours vide chez un humain. */
  siteWeb?: string;
}

export interface DemandeRecue {
  reference: string;
  message: string;
}

export interface ErreurApi {
  statut: number;
  message: string;
  champs?: Record<string, string>;
}

// ------------------------------------------------------------------ administration

export interface Utilisateur {
  id: number;
  nom: string;
  email: string;
  actif: boolean;
  dateCreation: string;
  derniereConnexion: string | null;
}

export interface Jeton {
  jeton: string;
  expireLe: string;
  utilisateur: Utilisateur;
}

export interface Parametre {
  cle: string;
  groupe: string;
  libelle: string;
  aide: string | null;
  type: TypeParametre;
  valeur: string | null;
  ordre: number;
  publie: boolean;
}

export interface DemandeResume {
  id: number;
  reference: string;
  type: TypeDemande;
  typeLibelle: string;
  statut: StatutDemande;
  nom: string;
  telephone: string | null;
  email: string | null;
  dateCreation: string;
}

export interface DemandeDetail extends DemandeResume {
  sections: SectionEnvoyee[];
  resume: string | null;
  noteInterne: string | null;
  dateModification: string | null;
}

export interface Page<T> {
  elements: T[];
  total: number;
  page: number;
  pages: number;
}

export interface Compteur {
  type: TypeDemande;
  libelle: string;
  total: number;
  nouvelles: number;
}

export interface TableauDeBord {
  nouvelles: number;
  cetteSemaine: number;
  total: number;
  parType: Compteur[];
  dernieres: DemandeResume[];
}
