import { inject } from '@angular/core';
import { ResolveFn, Routes } from '@angular/router';
import { adminGuard } from './guards/admin.guard';
import { SiteComponent } from './layouts/site/site.component';
import { ContenuService } from './services/contenu.service';

/** Titre d'onglet qui suit l'année du Hadj réglée dans l'administration. */
const titreHadj =
  (modele: (annee: number) => string): ResolveFn<string> =>
  () =>
    modele(inject(ContenuService).hadj.annee);

const inscription = () => import('./pages/inscription/inscription.component').then((m) => m.InscriptionComponent);

export const routes: Routes = [
  // ------------------------------------------------------------------ administration
  {
    path: 'admin/connexion',
    loadComponent: () => import('./pages/admin/connexion/connexion.component').then((m) => m.ConnexionComponent),
    title: 'Connexion · Administration Hidjra Voyages',
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadComponent: () => import('./layouts/admin/admin.component').then((m) => m.AdminComponent),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/admin/tableau-de-bord/tableau-de-bord.component').then((m) => m.TableauDeBordComponent),
        title: 'Tableau de bord · Administration',
      },
      {
        path: 'demandes',
        loadComponent: () => import('./pages/admin/demandes/demandes.component').then((m) => m.DemandesComponent),
        title: 'Demandes · Administration',
      },
      {
        path: 'demandes/:id',
        loadComponent: () =>
          import('./pages/admin/demande-detail/demande-detail.component').then((m) => m.DemandeDetailComponent),
        title: 'Demande · Administration',
      },
      {
        path: 'parametres',
        loadComponent: () => import('./pages/admin/parametres/parametres.component').then((m) => m.ParametresComponent),
        title: 'Paramètres du site · Administration',
      },
      {
        path: 'formules',
        loadComponent: () => import('./pages/admin/contenus/contenus.component').then((m) => m.ContenusComponent),
        data: { genre: 'formules' },
        title: 'Formules · Administration',
      },
      {
        path: 'actualites',
        loadComponent: () => import('./pages/admin/contenus/contenus.component').then((m) => m.ContenusComponent),
        data: { genre: 'articles' },
        title: 'Actualités · Administration',
      },
      {
        path: 'galeries',
        loadComponent: () => import('./pages/admin/contenus/contenus.component').then((m) => m.ContenusComponent),
        data: { genre: 'galeries' },
        title: 'Galeries · Administration',
      },
      {
        path: 'comptes',
        loadComponent: () => import('./pages/admin/comptes/comptes.component').then((m) => m.ComptesComponent),
        title: 'Comptes · Administration',
      },
    ],
  },

  // ------------------------------------------------------------------ site public
  {
    path: '',
    component: SiteComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/accueil/accueil.component').then((m) => m.AccueilComponent),
        title: titreHadj((a) => `Hidjra Voyages · Hadj ${a}, préinscriptions ouvertes`),
      },
      {
        path: 'hadj',
        loadComponent: () => import('./pages/hadj/hadj.component').then((m) => m.HadjComponent),
        title: titreHadj((a) => `Hadj ${a} · Hidjra Voyages`),
      },
      {
        path: 'oumra',
        loadComponent: () => import('./pages/oumra/oumra.component').then((m) => m.OumraComponent),
        title: 'Oumra Ramadan · Hidjra Voyages',
      },
      {
        path: 'billetterie',
        loadComponent: () =>
          import('./pages/billetterie/billetterie.component').then((m) => m.BilletterieComponent),
        title: 'Billetterie, hôtels et visas · Hidjra Voyages',
      },
      {
        path: 'a-propos',
        loadComponent: () => import('./pages/a-propos/a-propos.component').then((m) => m.AProposComponent),
        title: 'À propos · Hidjra Voyages',
      },
      {
        path: 'contact',
        loadComponent: () => import('./pages/contact/contact.component').then((m) => m.ContactComponent),
        title: 'Contact · Hidjra Voyages',
      },
      // L'adresse reste celle du site actuel (liens déjà partagés), quelle que soit l'année.
      {
        path: 'preinscription-hadj-2027',
        loadComponent: inscription,
        data: { type: 'hadj' },
        title: titreHadj((a) => `Préinscription Hadj ${a} · Hidjra Voyages`),
      },
      {
        path: 'inscription-oumra',
        loadComponent: inscription,
        data: { type: 'oumra' },
        title: 'Inscription Oumra · Hidjra Voyages',
      },
      {
        path: 'reservation-billetterie',
        loadComponent: inscription,
        data: { type: 'billet' },
        title: 'Réservation de billet · Hidjra Voyages',
      },
      { path: '**', redirectTo: '' },
    ],
  },
];
