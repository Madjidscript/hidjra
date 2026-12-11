import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  ArticleApi,
  DemandeDetail,
  DemandeResume,
  FormuleApi,
  GalerieApi,
  Page,
  Parametre,
  StatutDemande,
  TableauDeBord,
  TypeDemande,
  Utilisateur,
} from '../models/api.model';

export type GenreContenu = 'formules' | 'articles' | 'galeries';
export type Contenu = FormuleApi | ArticleApi | GalerieApi;

export interface FiltresDemandes {
  type?: TypeDemande | '';
  statut?: StatutDemande | '';
  recherche?: string;
  page?: number;
  taille?: number;
}

/** Les appels de l'espace d'administration (le jeton est ajouté par jetonInterceptor). */
@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/ws`;

  // ------------------------------------------------------------------ demandes

  tableauDeBord(): Promise<TableauDeBord> {
    return firstValueFrom(this.http.get<TableauDeBord>(`${this.api}/admin/tableau-de-bord`));
  }

  demandes(f: FiltresDemandes): Promise<Page<DemandeResume>> {
    return firstValueFrom(this.http.get<Page<DemandeResume>>(`${this.api}/admin/demandes`, { params: this.parametres(f) }));
  }

  demande(id: number): Promise<DemandeDetail> {
    return firstValueFrom(this.http.get<DemandeDetail>(`${this.api}/admin/demandes/${id}`));
  }

  mettreAJourDemande(id: number, statut: StatutDemande, noteInterne: string): Promise<DemandeDetail> {
    return firstValueFrom(this.http.put<DemandeDetail>(`${this.api}/admin/demandes/${id}`, { statut, noteInterne }));
  }

  supprimerDemande(id: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.api}/admin/demandes/${id}`));
  }

  /** Télécharge l'export CSV (ouvre la fenêtre d'enregistrement du navigateur). */
  async exporterDemandes(f: FiltresDemandes): Promise<void> {
    const fichier = await firstValueFrom(
      this.http.get(`${this.api}/admin/demandes/export`, { params: this.parametres(f), responseType: 'blob' }),
    );
    const url = URL.createObjectURL(fichier);
    const lien = document.createElement('a');
    lien.href = url;
    lien.download = `demandes-hidjra-${new Date().toISOString().slice(0, 10)}.csv`;
    lien.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ------------------------------------------------------------------ paramètres

  parametresSite(): Promise<Parametre[]> {
    return firstValueFrom(this.http.get<Parametre[]>(`${this.api}/admin/parametres`));
  }

  enregistrerParametres(valeurs: Record<string, string>): Promise<Parametre[]> {
    return firstValueFrom(this.http.put<Parametre[]>(`${this.api}/admin/parametres`, valeurs));
  }

  // ------------------------------------------------------------------ formules, actualités, galeries

  contenus<T extends Contenu>(genre: GenreContenu): Promise<T[]> {
    return firstValueFrom(this.http.get<T[]>(`${this.api}/admin/${genre}`));
  }

  enregistrerContenu<T extends Contenu>(genre: GenreContenu, contenu: T): Promise<T> {
    return firstValueFrom(
      contenu.id
        ? this.http.put<T>(`${this.api}/admin/${genre}/${contenu.id}`, contenu)
        : this.http.post<T>(`${this.api}/admin/${genre}`, contenu),
    );
  }

  supprimerContenu(genre: GenreContenu, id: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.api}/admin/${genre}/${id}`));
  }

  async envoyerImage(fichier: File): Promise<string> {
    const donnees = new FormData();
    donnees.append('fichier', fichier);
    const r = await firstValueFrom(this.http.post<{ url: string }>(`${this.api}/admin/fichiers`, donnees));
    return r.url;
  }

  // ------------------------------------------------------------------ comptes

  comptes(): Promise<Utilisateur[]> {
    return firstValueFrom(this.http.get<Utilisateur[]>(`${this.api}/admin/comptes`));
  }

  creerCompte(nom: string, email: string, motDePasse: string): Promise<Utilisateur> {
    return firstValueFrom(this.http.post<Utilisateur>(`${this.api}/admin/comptes`, { nom, email, motDePasse }));
  }

  basculerCompte(id: number): Promise<Utilisateur> {
    return firstValueFrom(this.http.put<Utilisateur>(`${this.api}/admin/comptes/${id}/basculer`, {}));
  }

  supprimerCompte(id: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.api}/admin/comptes/${id}`));
  }

  changerMotDePasse(actuel: string, nouveau: string): Promise<void> {
    return firstValueFrom(this.http.put<void>(`${this.api}/securite/mot-de-passe`, { actuel, nouveau }));
  }

  private parametres(f: FiltresDemandes): HttpParams {
    let p = new HttpParams();
    for (const [cle, valeur] of Object.entries(f)) {
      if (valeur !== undefined && valeur !== null && valeur !== '') p = p.set(cle, String(valeur));
    }
    return p;
  }
}

/** Libellés et couleurs communs aux écrans d'administration. */
export const STATUTS: { valeur: StatutDemande; libelle: string }[] = [
  { valeur: 'NOUVELLE', libelle: 'Nouvelle' },
  { valeur: 'EN_COURS', libelle: 'En cours' },
  { valeur: 'TRAITEE', libelle: 'Traitée' },
  { valeur: 'ANNULEE', libelle: 'Annulée' },
];

export const TYPES_DEMANDE: { valeur: TypeDemande; libelle: string; icone: string }[] = [
  { valeur: 'HADJ', libelle: 'Préinscriptions Hadj', icone: 'kaaba' },
  { valeur: 'OUMRA', libelle: 'Inscriptions Oumra', icone: 'croissant' },
  { valeur: 'BILLET', libelle: 'Billets d’avion', icone: 'avion' },
  { valeur: 'CONTACT', libelle: 'Messages', icone: 'telephone' },
];

export function libelleStatut(s: StatutDemande): string {
  return STATUTS.find((x) => x.valeur === s)?.libelle ?? s;
}

/** Message lisible à partir d'une erreur HTTP du back-end. */
export function messageErreur(e: unknown): string {
  const corps = (e as { error?: { message?: string; champs?: Record<string, string> } })?.error;
  if (corps?.champs && Object.keys(corps.champs).length) return Object.values(corps.champs).join(' ');
  if (corps?.message) return corps.message;
  return 'Le serveur ne répond pas. Vérifiez votre connexion et réessayez.';
}
