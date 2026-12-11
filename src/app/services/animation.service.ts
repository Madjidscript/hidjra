import { Injectable, NgZone, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { CustomEase } from 'gsap/CustomEase';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText, DrawSVGPlugin, MotionPathPlugin, CustomEase, ScrambleTextPlugin);

// Les deux courbes de la maison : une sortie douce et longue pour les apparitions,
// une courbe plus nerveuse pour les rideaux et les changements d'état.
CustomEase.create('hidjra', 'M0,0 C0.16,1 0.3,1 1,1');
CustomEase.create('rideau', 'M0,0 C0.76,0 0.24,1 1,1');

/**
 * Chef d'orchestre du mouvement :
 *  - enregistre les plugins GSAP une seule fois ;
 *  - pose le défilement amorti (ScrollSmoother) sur ordinateur ;
 *  - dit aux pages quand le préchargeur a fini (elles lancent alors leur entrée) ;
 *  - remet la page en haut et recalcule les déclencheurs à chaque navigation.
 * Avec « réduire les animations » (réglage du système), tout s'affiche sans mouvement.
 */
@Injectable({ providedIn: 'root' })
export class AnimationService {
  private readonly zone = inject(NgZone);
  private readonly router = inject(Router);

  private lisseur?: ScrollSmoother;
  private finIntro!: () => void;
  private readonly promesseIntro = new Promise<void>((resoudre) => (this.finIntro = resoudre));

  /** Vrai quand le préchargeur s'est retiré. */
  readonly introTerminee = signal(false);

  /** Vrai si l'utilisateur a demandé à réduire les animations. */
  readonly sobre =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Vrai sur un écran avec souris (curseur, aimantation, inclinaison). */
  readonly pointeurFin =
    typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.allerEnHaut();
      // Laisse la nouvelle page se rendre, puis recalcule les positions des déclencheurs.
      setTimeout(() => ScrollTrigger.refresh(), 120);
    });
  }

  /** À appeler une fois que #lisseur-cadre et #lisseur-contenu sont dans le DOM. */
  demarrerDefilement(): void {
    if (this.sobre || !this.pointeurFin || this.lisseur) return;
    this.zone.runOutsideAngular(() => {
      this.lisseur = ScrollSmoother.create({
        wrapper: '#lisseur-cadre',
        content: '#lisseur-contenu',
        smooth: 1.15,
        effects: true,
        normalizeScroll: false,
      });
    });
  }

  /** En quittant le site public pour l'administration : on rend le défilement natif. */
  arreterDefilement(): void {
    this.lisseur?.kill();
    this.lisseur = undefined;
    ScrollTrigger.getAll().forEach((t) => t.kill());
    document.documentElement.classList.remove('defilement-bloque');
  }

  /** Défilement doux vers un élément ou une position. */
  defilerVers(cible: string | Element | number): void {
    if (this.lisseur) {
      this.lisseur.scrollTo(cible as gsap.DOMTarget, true, 'top 90px');
      return;
    }
    if (typeof cible === 'number') {
      window.scrollTo({ top: cible, behavior: this.sobre ? 'auto' : 'smooth' });
    } else {
      const el = typeof cible === 'string' ? document.querySelector(cible) : cible;
      el?.scrollIntoView({ behavior: this.sobre ? 'auto' : 'smooth' });
    }
  }

  allerEnHaut(): void {
    if (this.lisseur) this.lisseur.scrollTop(0);
    else window.scrollTo(0, 0);
  }

  /** Coupe / relance le défilement (menu mobile ouvert, préchargeur). */
  bloquerDefilement(bloque: boolean): void {
    this.lisseur?.paused(bloque);
    document.documentElement.classList.toggle('defilement-bloque', bloque);
  }

  signalerFinIntro(): void {
    this.introTerminee.set(true);
    this.finIntro();
    ScrollTrigger.refresh();
  }

  /** Résolue quand le préchargeur a fini : les héros de page lancent leur entrée ensuite. */
  attendreIntro(): Promise<void> {
    return this.promesseIntro;
  }

  /** Exécute du code GSAP hors de la zone Angular (pas de détection de changements à chaque image). */
  horsZone<T>(fn: () => T): T {
    return this.zone.runOutsideAngular(fn);
  }

  rafraichir(): void {
    ScrollTrigger.refresh();
  }
}

export { gsap, ScrollTrigger, SplitText };
