import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthentificationService } from '../services/authentification.service';

/**
 * Ajoute le jeton de l'administrateur aux appels de l'API (sauf /ws/public, ouvert à tous).
 * Si le serveur répond 401 (session expirée), renvoie vers la page de connexion.
 */
export const jetonInterceptor: HttpInterceptorFn = (requete, suivant) => {
  const auth = inject(AuthentificationService);
  const versApi = requete.url.startsWith(`${environment.apiUrl}/ws/`);
  const publique = requete.url.startsWith(`${environment.apiUrl}/ws/public/`);
  const jeton = auth.jeton;

  const envoyee =
    versApi && !publique && jeton ? requete.clone({ setHeaders: { Authorization: `Bearer ${jeton}` } }) : requete;

  return suivant(envoyee).pipe(
    catchError((e: HttpErrorResponse) => {
      if (e.status === 401 && versApi && !publique && !requete.url.endsWith('/ws/securite/connexion')) {
        auth.deconnecter(true);
      }
      return throwError(() => e);
    }),
  );
};
