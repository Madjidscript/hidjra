import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Jeton, Utilisateur } from '../models/api.model';

const CLE = 'hidjra-admin';

/** Session de l'administrateur : le jeton est gardé dans le navigateur jusqu'à son expiration. */
@Injectable({ providedIn: 'root' })
export class AuthentificationService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly session = signal<Jeton | null>(this.lire());

  readonly utilisateur = computed(() => this.session()?.utilisateur ?? null);
  readonly estConnecte = computed(() => {
    const s = this.session();
    return !!s && new Date(s.expireLe).getTime() > Date.now();
  });

  get jeton(): string | null {
    return this.estConnecte() ? this.session()!.jeton : null;
  }

  async connecter(email: string, motDePasse: string): Promise<void> {
    const session = await firstValueFrom(
      this.http.post<Jeton>(`${environment.apiUrl}/ws/securite/connexion`, { email, motDePasse }),
    );
    this.session.set(session);
    localStorage.setItem(CLE, JSON.stringify(session));
  }

  mettreAJourUtilisateur(utilisateur: Utilisateur): void {
    const s = this.session();
    if (!s) return;
    const nouvelle = { ...s, utilisateur };
    this.session.set(nouvelle);
    localStorage.setItem(CLE, JSON.stringify(nouvelle));
  }

  deconnecter(retour = false): void {
    this.session.set(null);
    localStorage.removeItem(CLE);
    const url = this.router.url;
    this.router.navigate(['/admin/connexion'], retour && !url.startsWith('/admin/connexion') ? { queryParams: { retour: url } } : {});
  }

  private lire(): Jeton | null {
    try {
      const brut = localStorage.getItem(CLE);
      return brut ? (JSON.parse(brut) as Jeton) : null;
    } catch {
      return null;
    }
  }
}
