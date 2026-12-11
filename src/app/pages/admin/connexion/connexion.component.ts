import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { gsap } from 'gsap';
import { AuthentificationService } from '../../../services/authentification.service';
import { messageErreur } from '../../../services/admin.service';
import { IconeComponent } from '../../../shared/composants/icone/icone.component';

@Component({
  selector: 'app-connexion',
  imports: [FormsModule, RouterLink, IconeComponent],
  templateUrl: './connexion.component.html',
  styleUrl: './connexion.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConnexionComponent {
  private readonly auth = inject(AuthentificationService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;

  email = '';
  motDePasse = '';
  readonly voirMotDePasse = signal(false);
  readonly enCours = signal(false);
  readonly erreur = signal('');

  constructor() {
    document.documentElement.classList.remove('curseur-maison', 'defilement-bloque');
    if (this.auth.estConnecte()) this.router.navigateByUrl('/admin');
    afterNextRender(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const q = gsap.utils.selector(this.el);
      gsap
        .timeline({ defaults: { ease: 'power3.out' } })
        .from(q('.cx-orbite'), { scale: 0.6, autoAlpha: 0, duration: 1.4, stagger: 0.12 })
        .from(q('.cx-carte'), { y: 40, rotationX: 12, transformPerspective: 1200, autoAlpha: 0, duration: 1 }, 0.2)
        .from(q('.cx-carte > *'), { y: 18, autoAlpha: 0, duration: 0.7, stagger: 0.06 }, 0.45);
      gsap.to(q('.cx-avion'), { rotation: 360, duration: 18, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });
    });
  }

  async connecter(): Promise<void> {
    if (!this.email.trim() || !this.motDePasse) {
      this.erreur.set('Saisissez votre e-mail et votre mot de passe.');
      return;
    }
    this.enCours.set(true);
    this.erreur.set('');
    try {
      await this.auth.connecter(this.email.trim(), this.motDePasse);
      const retour = this.route.snapshot.queryParamMap.get('retour');
      this.router.navigateByUrl(retour?.startsWith('/admin') ? retour : '/admin');
    } catch (e) {
      this.erreur.set(messageErreur(e));
      gsap.fromTo(this.el.querySelector('.cx-carte'), { x: 0 }, { x: 0, duration: 0.45, keyframes: { x: [0, -10, 8, -5, 3, 0] } });
    } finally {
      this.enCours.set(false);
    }
  }
}
