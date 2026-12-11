import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthentificationService } from '../services/authentification.service';

/** Ferme l'administration à qui n'est pas connecté. */
export const adminGuard: CanActivateFn = (_route, etat) => {
  const auth = inject(AuthentificationService);
  if (auth.estConnecte()) return true;
  return inject(Router).createUrlTree(['/admin/connexion'], { queryParams: { retour: etat.url } });
};
