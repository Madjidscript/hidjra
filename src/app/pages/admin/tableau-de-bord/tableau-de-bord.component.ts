import { ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { gsap } from 'gsap';
import { TableauDeBord } from '../../../models/api.model';
import { AdminService, TYPES_DEMANDE, libelleStatut, messageErreur } from '../../../services/admin.service';
import { AuthentificationService } from '../../../services/authentification.service';
import { IconeComponent } from '../../../shared/composants/icone/icone.component';

@Component({
  selector: 'app-tableau-de-bord',
  imports: [DatePipe, RouterLink, IconeComponent],
  templateUrl: './tableau-de-bord.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TableauDeBordComponent {
  private readonly admin = inject(AdminService);
  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  readonly router = inject(Router);
  readonly auth = inject(AuthentificationService);

  readonly donnees = signal<TableauDeBord | null>(null);
  readonly erreur = signal('');
  readonly libelleStatut = libelleStatut;

  constructor() {
    this.charger();
  }

  icone(type: string): string {
    return TYPES_DEMANDE.find((t) => t.valeur === type)?.icone ?? 'document';
  }

  bonjour(): string {
    const h = new Date().getHours();
    return h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
  }

  private async charger(): Promise<void> {
    try {
      this.donnees.set(await this.admin.tableauDeBord());
      requestAnimationFrame(() => this.animer());
    } catch (e) {
      this.erreur.set(messageErreur(e));
    }
  }

  /** Les cartes montent l'une après l'autre et les chiffres défilent jusqu'à leur valeur. */
  private animer(): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const q = gsap.utils.selector(this.el);
    gsap.from(q('.a-stat, .a-carte'), { y: 24, autoAlpha: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out' });
    q('.a-stat-valeur').forEach((n: HTMLElement) => {
      const cible = Number(n.textContent);
      if (!cible) return;
      const compteur = { v: 0 };
      gsap.to(compteur, {
        v: cible,
        duration: 1.1,
        ease: 'power2.out',
        onUpdate: () => (n.textContent = String(Math.round(compteur.v))),
      });
    });
  }
}
