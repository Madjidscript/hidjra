import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  inject,
  input,
} from '@angular/core';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { Etape } from '../../../models/contenu.model';
import { AnimationService, gsap } from '../../../services/animation.service';

/**
 * « Le voyage du pèlerin » : la section se fige pendant qu'on défile.
 * Le trajet Abidjan → Médine → La Mecque se trace, l'avion suit la courbe nez en avant
 * (décollage, atterrissage, demi-tour au sol), puis rentre à Abidjan pour l'étape « Retour ».
 * Quand on remonte la page, l'avion pivote pour regarder dans le sens où il se déplace.
 * Les étapes glissent de droite à gauche, chacune s'allumant à son tour.
 * Sur mobile, pas d'épinglage : les étapes s'empilent et apparaissent une à une.
 */
@Component({
  selector: 'app-parcours',
  templateUrl: './parcours.component.html',
  styleUrl: './parcours.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParcoursComponent implements OnDestroy {
  readonly etapes = input.required<Etape[]>();
  readonly titre = input('Le voyage du pèlerin');

  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);
  private mm?: gsap.MatchMedia;

  readonly etoiles = Array.from({ length: 50 }, () => ({
    x: Math.random() * 100,
    y: Math.random() * 60,
    t: Math.random() * 3 + 1,
  }));

  constructor() {
    afterNextRender(() => {
      if (this.animation.sobre) return;
      this.animation.horsZone(() => this.animer());
    });
  }

  private animer(): void {
    const scene = this.el.querySelector('.scene') as HTMLElement;
    const piste = this.el.querySelector('.piste') as HTMLElement;
    const trajet = this.el.querySelector('#trajet') as SVGPathElement;
    const retour = this.el.querySelector('.retour') as SVGPathElement;
    const avion = this.el.querySelector('.avion') as SVGGElement;
    const escales = this.el.querySelectorAll('.escale');
    const cartes = this.el.querySelectorAll<HTMLElement>('.etape');
    const jauge = this.el.querySelector('.jauge-remplie') as HTMLElement;

    this.mm = gsap.matchMedia();

    this.mm.add('(min-width: 900px)', () => {
      // La piste commence après la marge gauche de .fenetre : elle doit parcourir sa largeur moins la place visible.
      const fenetre = piste.parentElement!;
      const distance = () =>
        piste.scrollWidth - (fenetre.clientWidth - parseFloat(getComputedStyle(fenetre).paddingLeft)) + 8;

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: scene,
          start: 'top top',
          end: () => `+=${distance() + window.innerHeight * 0.8}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: (st) => {
            const actif = Math.min(cartes.length - 1, Math.floor(st.progress * cartes.length));
            cartes.forEach((c, i) => c.classList.toggle('active', i === actif));
          },
        },
      });

      // Découpage de la progression : aller, demi-tour au sol, retour
      const FIN_ALLER = 0.8;
      const DEBUT_RETOUR = 0.86;
      const aller = MotionPathPlugin.getRawPath(trajet);
      const cheminRetour = MotionPathPlugin.getRawPath(retour);
      MotionPathPlugin.cacheRawPathMeasurements(aller);
      MotionPathPlugin.cacheRawPathMeasurements(cheminRetour);
      const point = (chemin: ReturnType<typeof MotionPathPlugin.getRawPath>, t: number) =>
        MotionPathPlugin.getPositionOnPath(chemin, t, true) as { x: number; y: number; angle: number };
      const ecart = (a: number, b: number) => ((((b - a) % 360) + 540) % 360) - 180;
      const angleArrivee = point(aller, 1).angle;
      const angleRedepart = point(cheminRetour, 0).angle;

      const vol = { p: 0 };
      const cap = { r: 0 };
      let dernier = 0;
      let sens = 1;

      const poserAvion = () => {
        const p = vol.p;
        let x: number, y: number, angle: number, echelle: number;
        if (p <= FIN_ALLER) {
          const t = p / FIN_ALLER;
          ({ x, y, angle } = point(aller, t));
          echelle = 0.7 + 0.45 * Math.sin(Math.PI * t); // petit au sol, grand en altitude
        } else if (p < DEBUT_RETOUR) {
          const k = gsap.parseEase('power2.inOut')((p - FIN_ALLER) / (DEBUT_RETOUR - FIN_ALLER));
          ({ x, y } = point(aller, 1));
          angle = angleArrivee + ecart(angleArrivee, angleRedepart) * k;
          echelle = 0.7;
        } else {
          const t = (p - DEBUT_RETOUR) / (1 - DEBUT_RETOUR);
          ({ x, y, angle } = point(cheminRetour, t));
          echelle = 0.7 + 0.35 * Math.sin(Math.PI * t);
        }

        // Sens réel du déplacement (le scrub lisse le défilement, on lit donc le vrai delta)
        const delta = p - dernier;
        dernier = p;
        if (Math.abs(delta) > 0.0004) {
          const nouveau = delta > 0 ? 1 : -1;
          if (nouveau !== sens) {
            sens = nouveau;
            gsap.to(cap, { r: sens > 0 ? 0 : 180, duration: 0.45, ease: 'power2.inOut', overwrite: true, onUpdate: poserAvion });
          }
        }

        avion.setAttribute(
          'transform',
          `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(angle + cap.r).toFixed(2)}) scale(${echelle.toFixed(3)})`,
        );
      };
      poserAvion();

      tl.to(piste, { x: () => -distance(), duration: 1 }, 0)
        .fromTo(trajet, { drawSVG: '0%' }, { drawSVG: '100%', duration: FIN_ALLER }, 0)
        .fromTo(retour, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1 - DEBUT_RETOUR }, DEBUT_RETOUR)
        .to(vol, { p: 1, duration: 1, onUpdate: poserAvion }, 0)
        .fromTo(jauge, { scaleX: 0 }, { scaleX: 1, duration: 1 }, 0)
        .from(escales[1], { scale: 0, opacity: 0, transformOrigin: 'center', duration: 0.05 }, 0.58)
        .from(escales[2], { scale: 0, opacity: 0, transformOrigin: 'center', duration: 0.05 }, FIN_ALLER - 0.04);
    });

    this.mm.add('(max-width: 899px)', () => {
      gsap.fromTo(
        trajet,
        { drawSVG: '0%' },
        { drawSVG: '100%', ease: 'none', scrollTrigger: { trigger: scene, start: 'top 70%', end: 'center 40%', scrub: 1 } },
      );
      gsap.set(avion, { opacity: 0 });
      gsap.set(retour, { opacity: 0 });
      cartes.forEach((c) => {
        c.classList.add('active');
        gsap.from(c, { autoAlpha: 0, y: 50, duration: 0.9, ease: 'hidjra', scrollTrigger: { trigger: c, start: 'top 88%', once: true } });
      });
    });
  }

  ngOnDestroy(): void {
    this.mm?.revert();
  }
}
