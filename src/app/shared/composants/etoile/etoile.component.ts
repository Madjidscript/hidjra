import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  inject,
  input,
} from '@angular/core';
import { AnimationService, gsap } from '../../../services/animation.service';

/** Point sur un cercle de centre (200, 200). */
function point(rayon: number, angleDeg: number): string {
  const a = (angleDeg * Math.PI) / 180;
  return `${(200 + rayon * Math.cos(a)).toFixed(2)} ${(200 + rayon * Math.sin(a)).toFixed(2)}`;
}

function polygone(rayon: number, cotes: number, decalage = 0): string {
  return (
    Array.from({ length: cotes }, (_, i) => `${i ? 'L' : 'M'}${point(rayon, decalage + (360 / cotes) * i)}`).join(' ') +
    'Z'
  );
}

/** Étoile {n/k} : chaque sommet relié au k-ième suivant. */
function etoile(rayon: number, n: number, k: number, decalage = 0): string {
  let d = '';
  for (let i = 0; i < n; i++) {
    d += `M${point(rayon, decalage + (360 / n) * i)} L${point(rayon, decalage + (360 / n) * ((i + k) % n))} `;
  }
  return d;
}

const TRACES = [
  `M${point(190, 0)} A190 190 0 1 1 ${point(190, 359.99)}`,
  polygone(158, 4, 45),
  polygone(158, 4, 0),
  etoile(150, 16, 5, 11.25),
  etoile(112, 8, 3, 22.5),
  polygone(58, 8, 22.5),
  `M${point(30, 0)} A30 30 0 1 1 ${point(30, 359.99)}`,
];

/**
 * Étoile à huit branches (khatam) dessinée au trait d'or.
 *   <app-etoile trace="intro" />        se dessine à la fin du préchargeur puis tourne lentement
 *   <app-etoile trace="defilement" />   se dessine en suivant le défilement
 */
@Component({
  selector: 'app-etoile',
  template: `
    <svg viewBox="0 0 400 400" fill="none" aria-hidden="true">
      @for (d of traces; track $index) {
        <path [attr.d]="d" [class.fin]="$index > 2" />
      }
      @for (a of rayons; track a) {
        <circle [attr.cx]="pos(a)[0]" [attr.cy]="pos(a)[1]" r="2.4" class="perle" />
      }
    </svg>
  `,
  styles: `
    :host { display: block; aspect-ratio: 1; color: var(--accent); pointer-events: none; }
    svg { width: 100%; height: 100%; overflow: visible; }
    path { stroke: currentColor; stroke-width: 1.1; vector-effect: non-scaling-stroke; }
    path.fin { stroke-opacity: .55; }
    .perle { fill: currentColor; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EtoileComponent implements OnDestroy {
  readonly trace = input<'intro' | 'defilement' | 'aucun'>('defilement');
  readonly rotation = input(true);

  readonly traces = TRACES;
  readonly rayons = Array.from({ length: 16 }, (_, i) => i * 22.5);

  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);
  private ctx?: gsap.Context;

  pos(angle: number): [number, number] {
    const a = (angle * Math.PI) / 180;
    return [200 + 176 * Math.cos(a), 200 + 176 * Math.sin(a)];
  }

  constructor() {
    afterNextRender(async () => {
      if (this.animation.sobre || this.trace() === 'aucun') return;
      const svg = this.el.querySelector('svg')!;
      const chemins = this.el.querySelectorAll('path');
      const perles = this.el.querySelectorAll('.perle');

      if (this.trace() === 'intro') {
        gsap.set(chemins, { drawSVG: '0%' });
        gsap.set(perles, { scale: 0, transformOrigin: 'center' });
        await this.animation.attendreIntro();
      }

      this.animation.horsZone(() => {
        this.ctx = gsap.context(() => {
          if (this.rotation()) {
            gsap.to(svg, { rotation: 360, duration: 160, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
          }
          if (this.trace() === 'intro') {
            gsap.to(chemins, { drawSVG: '100%', duration: 2.6, ease: 'power2.inOut', stagger: 0.12 });
            gsap.to(perles, { scale: 1, duration: 0.6, ease: 'back.out(3)', stagger: 0.04, delay: 1.2 });
          } else {
            gsap.fromTo(
              chemins,
              { drawSVG: '0%' },
              {
                drawSVG: '100%',
                ease: 'none',
                stagger: 0.08,
                scrollTrigger: { trigger: this.el, start: 'top 90%', end: 'bottom 30%', scrub: 1 },
              },
            );
          }
        });
      });
    });
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
