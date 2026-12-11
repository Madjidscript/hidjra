import { ChangeDetectionStrategy, Component, ViewEncapsulation, afterNextRender, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { gsap } from 'gsap';
import { AuthentificationService } from '../../services/authentification.service';
import { IconeComponent } from '../../shared/composants/icone/icone.component';

interface EntreeMenu {
  lien: string;
  libelle: string;
  icone: string;
  exact?: boolean;
}

/**
 * Coquille de l'espace d'administration : menu latéral, en-tête, zone de travail.
 * Sa feuille de style (admin.component.scss) est partagée par tous les écrans d'administration :
 * elle n'est pas encapsulée, mais tout y est rangé sous la classe .admin.
 */
@Component({
  selector: 'app-admin',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconeComponent],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminComponent {
  readonly auth = inject(AuthentificationService);
  private readonly router = inject(Router);

  readonly menuOuvert = signal(false);

  readonly menu: { titre: string; entrees: EntreeMenu[] }[] = [
    {
      titre: 'Suivi',
      entrees: [
        { lien: '/admin', libelle: 'Tableau de bord', icone: 'tableau', exact: true },
        { lien: '/admin/demandes', libelle: 'Demandes', icone: 'document' },
      ],
    },
    {
      titre: 'Le site',
      entrees: [
        { lien: '/admin/parametres', libelle: 'Paramètres', icone: 'reglages' },
        { lien: '/admin/formules', libelle: 'Formules', icone: 'kaaba' },
        { lien: '/admin/actualites', libelle: 'Actualités', icone: 'journal' },
        { lien: '/admin/galeries', libelle: 'Galeries', icone: 'image' },
      ],
    },
    {
      titre: 'Équipe',
      entrees: [{ lien: '/admin/comptes', libelle: 'Comptes', icone: 'utilisateurs' }],
    },
  ];

  constructor() {
    // L'administration vit sans le curseur ni le défilement amorti du site public.
    document.documentElement.classList.remove('curseur-maison', 'defilement-bloque');
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.menuOuvert.set(false);
      window.scrollTo(0, 0);
    });
    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from('.admin-menu .admin-lien', { x: -18, autoAlpha: 0, duration: 0.6, stagger: 0.04, ease: 'power3.out', delay: 0.1 });
    });
  }

  initiales(): string {
    const nom = this.auth.utilisateur()?.nom ?? '';
    return (
      nom
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((m) => m[0]!.toUpperCase())
        .join('') || 'A'
    );
  }
}
