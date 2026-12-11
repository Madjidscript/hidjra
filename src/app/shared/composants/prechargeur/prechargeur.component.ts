import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { AnimationService, SplitText, gsap } from '../../../services/animation.service';

const CLE_SESSION = 'hidjra.intro.vue';

/** L'orbite du logo : une ellipse autour de la Kaaba (repère 600 × 600), parcourue depuis son point droit. */
const ELLIPSE = 'M580 330 A280 80 0 1 1 20 330 A280 80 0 1 1 580 330';

/**
 * Préchargement cinématique en 3D, tiré du logo de l'agence :
 *   1. la nuit s'allume ; la Kaaba arrive du fond de la scène en pivotant sur elle-même ;
 *   2. un reflet balaie sa bande dorée ; l'orbite cyan du logo se trace autour d'elle ;
 *   3. l'avion fait le tour de la Kaaba (devant puis derrière, plus petit au loin) ;
 *   4. HIDJRA VOYAGES bascule lettre à lettre, « Agence · Hadj et Oumra » en orange ;
 *   5. l'avion décolle hors champ, la caméra plonge vers la Kaaba et le rideau s'ouvre.
 * Le film complet n'est joué qu'une fois par session (ou avec « ?intro » dans l'adresse) ;
 * ensuite, le logo apparaît un instant. Avec « réduire les animations », rien ne s'affiche.
 */
@Component({
  selector: 'app-prechargeur',
  templateUrl: './prechargeur.component.html',
  styleUrl: './prechargeur.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrechargeurComponent {
  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);

  readonly ellipse = ELLIPSE;
  readonly visible = signal(true);
  readonly etoiles = Array.from({ length: 70 }, () => ({
    x: Math.random() * 100,
    y: Math.random() * 100,
    t: Math.random() * 2.4 + 0.6,
    d: Math.random() * 3,
  }));

  constructor() {
    if (this.animation.sobre) {
      this.visible.set(false);
      queueMicrotask(() => this.animation.signalerFinIntro());
      return;
    }
    afterNextRender(() => {
      this.animation.bloquerDefilement(true);
      let dejaVu = false;
      try {
        dejaVu = sessionStorage.getItem(CLE_SESSION) === '1';
        sessionStorage.setItem(CLE_SESSION, '1');
      } catch {
        /* stockage indisponible : on joue le film */
      }
      const forcer = /[?&]intro\b/.test(location.search);
      this.animation.horsZone(() => (dejaVu && !forcer ? this.versionCourte() : this.film()));
    });
  }

  private async film(): Promise<void> {
    await document.fonts.ready;
    const $ = <T extends Element = HTMLElement>(s: string) => this.el.querySelector(s) as unknown as T;

    const kaaba = $('.pc-kaaba');
    const avion = $('.pc-avion');
    const planAvion = $('.pc-plan-avion');
    const traces = this.el.querySelectorAll('.pc-trace');
    const nombre = $('.pc-nombre');
    const scene = $('.pc-scene');
    const lettres = SplitText.create($('.pc-nom'), { type: 'chars' });

    // Position de l'avion sur l'orbite, calculée à chaque image : il suit la courbe, nez en avant,
    // passe devant la Kaaba sur la moitié basse et derrière elle (plus petit) sur la moitié haute.
    const chemin = MotionPathPlugin.getRawPath(ELLIPSE);
    MotionPathPlugin.cacheRawPathMeasurements(chemin);
    const vol = { p: 0 };
    const compteur = { n: 0 };
    const poserAvion = () => {
      const t = ((vol.p % 1) + 1) % 1;
      const k = scene.clientWidth / 600;
      const pos = MotionPathPlugin.getPositionOnPath(chemin, t, true) as { x: number; y: number; angle: number };
      const devant = t < 0.5;
      planAvion.style.zIndex = devant ? '4' : '1';
      gsap.set(avion, {
        x: pos.x * k,
        y: pos.y * k,
        rotation: pos.angle,
        scale: 0.8 + 0.38 * Math.sin(t * Math.PI * 2),
      });
    };

    gsap.set(traces, { drawSVG: '0%' });
    gsap.set(avion, { autoAlpha: 0 });
    gsap.set(kaaba, { z: -1400, rotationY: -250, rotationX: 8, autoAlpha: 0 });
    gsap.set(lettres.chars, { rotationX: -100, yPercent: 40, autoAlpha: 0, transformOrigin: '50% 50% -24px' });
    gsap.set('.pc-sous-titre', { autoAlpha: 0, letterSpacing: '1em' });
    poserAvion();

    const tl = gsap.timeline({ defaults: { ease: 'hidjra' } });
    tl.from('.pc-ciel i', { opacity: 0, duration: 1.2, stagger: { each: 0.012, from: 'random' } }, 0)
      .from('.pc-halo', { scale: 0.3, opacity: 0, duration: 2.2, ease: 'power2.out' }, 0)
      // 1. La Kaaba arrive du fond en pivotant, puis se pose de trois quarts
      .to(kaaba, { autoAlpha: 1, duration: 0.5 }, 0.1)
      .to(kaaba, { z: 0, rotationY: -32, rotationX: -16, duration: 2.3, ease: 'power3.out' }, 0.1)
      .from('.pc-ombre', { opacity: 0, scale: 0.4, duration: 1.6 }, 0.9)
      // 2. Le reflet balaie la bande dorée
      .fromTo(kaaba, { '--brille': '-130%' }, { '--brille': '130%', duration: 1.4, ease: 'power2.inOut' }, 1.5)
      // 3. L'orbite se trace pendant que l'avion fait son premier tour
      .to(traces, { drawSVG: '100%', duration: 1.6, ease: 'power2.inOut' }, 0.8)
      .to(avion, { autoAlpha: 1, duration: 0.4 }, 0.8)
      .to(vol, { p: 1.5, duration: 2.8, ease: 'power1.inOut', onUpdate: poserAvion }, 0.8)
      // 4. Le nom bascule lettre à lettre, en 3D
      .to(lettres.chars, { rotationX: 0, yPercent: 0, autoAlpha: 1, duration: 1.1, stagger: 0.045, ease: 'back.out(1.6)' }, 1.5)
      .to('.pc-sous-titre', { autoAlpha: 1, letterSpacing: '0.42em', duration: 1.4 }, 2)
      // Compteur et barre de chargement
      .to(
        compteur,
        {
          n: 100,
          duration: 3.3,
          ease: 'power2.inOut',
          onUpdate: () => (nombre.textContent = String(Math.round(compteur.n)).padStart(3, '0')),
        },
        0.2,
      )
      .to('.pc-trait', { scaleX: 1, duration: 3.3, ease: 'power2.inOut' }, 0.2)
      .addLabel('sortie', 3.75)
      // 5. L'avion décolle hors champ, la caméra plonge vers la Kaaba
      .to(avion, { x: '+=' + scene.clientWidth, y: '-=' + scene.clientWidth * 0.7, scale: 2.4, rotation: -32, autoAlpha: 0, duration: 1, ease: 'power2.in' }, 'sortie')
      .to(lettres.chars, { rotationX: 100, yPercent: -40, autoAlpha: 0, duration: 0.6, stagger: 0.02, ease: 'power2.in' }, 'sortie')
      .to('.pc-sous-titre, .pc-pied', { autoAlpha: 0, duration: 0.4 }, 'sortie')
      .to(kaaba, { rotationY: 10, rotationX: -6, duration: 1.2, ease: 'power2.in' }, 'sortie')
      .to(scene, { scale: 5, autoAlpha: 0, filter: 'blur(6px)', duration: 1.1, ease: 'power3.in' }, 'sortie+=0.25')
      .to('.pc-volet-haut', { yPercent: -100, duration: 1.2, ease: 'rideau' }, 'sortie+=0.85')
      .to('.pc-volet-bas', { yPercent: 100, duration: 1.2, ease: 'rideau' }, '<')
      .to('.pc-ciel', { opacity: 0, duration: 0.6 }, '<')
      .add(() => this.terminer(), '<+=0.3')
      .add(() => this.visible.set(false));
  }

  private versionCourte(): void {
    gsap.set('.pc-scene, .pc-nom, .pc-sous-titre, .pc-pied', { display: 'none' });
    gsap
      .timeline()
      .fromTo('.pc-logo-court', { opacity: 0, scale: 0.7, rotationY: -90 }, { opacity: 1, scale: 1, rotationY: 0, duration: 0.6, ease: 'back.out(2)' })
      .to('.pc-logo-court', { opacity: 0, scale: 1.3, duration: 0.35, ease: 'power2.in' }, '+=0.2')
      .to('.pc-volet-haut', { yPercent: -100, duration: 0.9, ease: 'rideau' }, '<')
      .to('.pc-volet-bas', { yPercent: 100, duration: 0.9, ease: 'rideau' }, '<')
      .to('.pc-ciel', { opacity: 0, duration: 0.4 }, '<')
      .add(() => this.terminer(), '<+=0.2')
      .add(() => this.visible.set(false));
  }

  private terminer(): void {
    this.animation.bloquerDefilement(false);
    this.animation.signalerFinIntro();
  }
}
