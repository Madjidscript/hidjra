import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  inject,
  input,
} from '@angular/core';
import { AnimationService, ScrollTrigger, gsap } from '../../../services/animation.service';

/**
 * Bandeau de mots qui défile sans fin. Il accélère avec le défilement de la page,
 * change de sens quand on remonte, et s'incline légèrement sous la vitesse.
 *   <app-bandeau-defilant [mots]="['Hadj 2027', 'Oumra']" [sens]="-1" variante="contour" />
 */
@Component({
  selector: 'app-bandeau-defilant',
  template: `
    <div class="piste">
      @for (copie of [0, 1]; track copie) {
        <div class="groupe" [attr.aria-hidden]="copie === 1 ? 'true' : null">
          @for (mot of mots(); track $index) {
            <span class="mot">{{ mot }}</span>
            <svg class="separateur" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
            </svg>
          }
        </div>
      }
    </div>
  `,
  styleUrl: './bandeau-defilant.component.scss',
  host: { '[class]': 'variante()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BandeauDefilantComponent implements OnDestroy {
  readonly mots = input.required<string[]>();
  readonly sens = input<1 | -1>(1);
  readonly duree = input(38);
  readonly variante = input<'plein' | 'contour' | 'or'>('plein');

  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);
  private ctx?: gsap.Context;

  constructor() {
    afterNextRender(() => {
      if (this.animation.sobre) return;
      this.animation.horsZone(() => {
        this.ctx = gsap.context(() => {
          const piste = this.el.querySelector('.piste') as HTMLElement;
          const sens = this.sens();
          const boucle = gsap.fromTo(
            piste,
            { xPercent: sens === 1 ? 0 : -50 },
            { xPercent: sens === 1 ? -50 : 0, duration: this.duree(), ease: 'none', repeat: -1 },
          );
          // Avance de plusieurs tours : le bandeau peut repartir en arrière sans buter sur le début.
          boucle.totalTime(this.duree() * 500);
          const incliner =gsap.quickTo(piste, 'skewX', { duration: 0.5, ease: 'power3' });
          let direction = 1;

          ScrollTrigger.create({
            trigger: this.el,
            start: 'top bottom',
            end: 'bottom top',
            onUpdate: (st) => {
              const vitesse = st.getVelocity();
              direction = st.direction;
              const elan = gsap.utils.clamp(1, 7, 1 + Math.abs(vitesse) / 260);
              gsap.to(boucle, { timeScale: direction * elan, duration: 0.2, overwrite: true });
              gsap.to(boucle, { timeScale: direction, duration: 1.4, delay: 0.25, ease: 'power2.out' });
              incliner(gsap.utils.clamp(-8, 8, (-vitesse / 400) * sens));
              gsap.delayedCall(0.3, () => incliner(0));
            },
          });
        });
      });
    });
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
