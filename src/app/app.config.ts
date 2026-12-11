import {
  ApplicationConfig,
  LOCALE_ID,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import localeFr from '@angular/common/locales/fr';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';

import { routes } from './app.routes';
import { jetonInterceptor } from './interceptors/jeton.interceptor';
import { ContenuService } from './services/contenu.service';

registerLocaleData(localeFr);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    // Les transitions entre pages passent par l'API View Transitions du navigateur
    // (le rideau est décrit dans styles.scss). Le retour en haut de page est géré
    // par AnimationService, parce que ScrollSmoother tient le défilement.
    provideRouter(routes, withComponentInputBinding(), withViewTransitions({ skipInitialTransition: true })),
    provideHttpClient(withFetch(), withInterceptors([jetonInterceptor])),
    // Les réglages de l'administration (coordonnées, dates, RIB, formules...) sont lus avant
    // le premier affichage. Jamais bloquant plus de 2,5 s : voir ContenuService.charger().
    provideAppInitializer(() => inject(ContenuService).charger()),
    { provide: LOCALE_ID, useValue: 'fr-FR' },
  ],
};
