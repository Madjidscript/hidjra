import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom, timeout } from 'rxjs';
import { environment } from '../../environments/environment';
import { DemandeEnvoyee, DemandeRecue, ErreurApi } from '../models/api.model';

/** Envoie les formulaires du site au back-end (POST /ws/public/demandes). */
@Injectable({ providedIn: 'root' })
export class DemandeService {
  private readonly http = inject(HttpClient);

  envoyer(demande: DemandeEnvoyee): Promise<DemandeRecue> {
    return firstValueFrom(
      this.http.post<DemandeRecue>(`${environment.apiUrl}/ws/public/demandes`, demande).pipe(timeout(15000)),
    );
  }

  /** Message à montrer au visiteur quand l'envoi échoue. */
  static messageErreur(e: unknown): string {
    if (e instanceof HttpErrorResponse && e.status > 0 && e.status < 500) {
      const corps = e.error as ErreurApi | null;
      if (corps?.champs && Object.keys(corps.champs).length) return Object.values(corps.champs).join(' ');
      if (corps?.message) return corps.message;
    }
    return 'Le serveur ne répond pas pour le moment.';
  }
}
