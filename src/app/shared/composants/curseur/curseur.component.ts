import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { AnimationService, gsap } from '../../../services/animation.service';

/**
 * Curseur maison (ordinateur seulement) : un point qui suit la souris et un anneau d'or qui
 * le rattrape avec un temps de retard. Sur un lien, l'anneau grossit ; sur un élément
 * [data-curseur="Voir"], il devient une pastille avec ce mot.
 */
@Component({
  selector: 'app-curseur',
  template: `
    @if (actif) {
      <div class="anneau" [class.survol]="survol()" [class.etiquette]="!!etiquette()">
        <span>{{ etiquette() }}</span>
      </div>
      <div class="point"></div>
    }
  `,
  styles: `
    :host { position: fixed; inset: 0; z-index: 9500; pointer-events: none; }
    .point, .anneau { position: fixed; left: 0; top: 0; border-radius: 50%; will-change: transform; }
    .point { width: 6px; height: 6px; margin: -3px 0 0 -3px; background: var(--accent); }
    .anneau {
      width: 40px; height: 40px; margin: -20px 0 0 -20px;
      border: 1px solid rgba(11, 192, 247, .7);
      display: grid; place-items: center;
      transition: width .45s var(--sortie), height .45s var(--sortie), margin .45s var(--sortie),
                  background-color .45s var(--sortie), border-color .45s;
    }
    .anneau span { font-size: 11px; font-weight: 600; letter-spacing: .16em; text-transform: uppercase;
      color: var(--nuit); opacity: 0; transition: opacity .3s; }
    .anneau.survol { width: 64px; height: 64px; margin: -32px 0 0 -32px; background: rgba(11, 192, 247, .12); }
    .anneau.etiquette { width: 96px; height: 96px; margin: -48px 0 0 -48px; background: var(--accent); border-color: var(--accent); }
    .anneau.etiquette span { opacity: 1; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CurseurComponent implements OnDestroy {
  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);

  readonly actif = this.animation.pointeurFin && !this.animation.sobre;
  readonly survol = signal(false);
  readonly etiquette = signal('');
  private nettoyer?: () => void;

  constructor() {
    if (!this.actif) return;
    afterNextRender(() => {
      document.documentElement.classList.add('curseur-maison');
      const point = this.el.querySelector('.point') as HTMLElement;
      const anneau = this.el.querySelector('.anneau') as HTMLElement;

      this.animation.horsZone(() => {
        gsap.set([point, anneau], { x: -100, y: -100 });
        const pointX = gsap.quickTo(point, 'x', { duration: 0.12, ease: 'power3' });
        const pointY = gsap.quickTo(point, 'y', { duration: 0.12, ease: 'power3' });
        const anneauX = gsap.quickTo(anneau, 'x', { duration: 0.55, ease: 'power3' });
        const anneauY = gsap.quickTo(anneau, 'y', { duration: 0.55, ease: 'power3' });

        const bouger = (e: PointerEvent) => {
          pointX(e.clientX);
          pointY(e.clientY);
          anneauX(e.clientX);
          anneauY(e.clientY);
        };
        const survoler = (e: Event) => {
          const cible = (e.target as Element)?.closest?.('a, button, [data-curseur], input, textarea, select');
          const mot = cible?.getAttribute('data-curseur') ?? '';
          if (mot !== this.etiquette()) this.etiquette.set(mot);
          if (!!cible !== this.survol()) this.survol.set(!!cible);
        };
        const sortir = () => gsap.to([point, anneau], { opacity: 0, duration: 0.3 });
        const entrer = () => gsap.to([point, anneau], { opacity: 1, duration: 0.3 });

        window.addEventListener('pointermove', bouger, { passive: true });
        document.addEventListener('pointerover', survoler, { passive: true });
        document.documentElement.addEventListener('pointerleave', sortir);
        document.documentElement.addEventListener('pointerenter', entrer);
        this.nettoyer = () => {
          window.removeEventListener('pointermove', bouger);
          document.removeEventListener('pointerover', survoler);
          document.documentElement.removeEventListener('pointerleave', sortir);
          document.documentElement.removeEventListener('pointerenter', entrer);
        };
      });
    });
  }

  ngOnDestroy(): void {
    this.nettoyer?.();
    document.documentElement.classList.remove('curseur-maison');
  }
}
