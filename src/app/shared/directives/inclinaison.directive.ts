import { Directive, ElementRef, OnDestroy, afterNextRender, inject, input } from '@angular/core';
import { AnimationService, gsap } from '../../services/animation.service';

/**
 * Incline la carte en 3D sous la souris et fait glisser un reflet (variables CSS --reflet-x / --reflet-y).
 *   <article class="carte" appInclinaison>
 */
@Directive({ selector: '[appInclinaison]' })
export class InclinaisonDirective implements OnDestroy {
  readonly appInclinaison = input<number | ''>(8);

  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);
  private nettoyer?: () => void;

  constructor() {
    afterNextRender(() => {
      if (this.animation.sobre || !this.animation.pointeurFin) return;
      const angle = Number(this.appInclinaison()) || 8;
      this.animation.horsZone(() => {
        gsap.set(this.el, { transformPerspective: 900, transformStyle: 'preserve-3d' });
        const versRx = gsap.quickTo(this.el, 'rotationX', { duration: 0.5, ease: 'power2.out' });
        const versRy = gsap.quickTo(this.el, 'rotationY', { duration: 0.5, ease: 'power2.out' });

        const bouger = (e: PointerEvent) => {
          const r = this.el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          versRy((px - 0.5) * angle * 2);
          versRx((0.5 - py) * angle * 2);
          this.el.style.setProperty('--reflet-x', `${px * 100}%`);
          this.el.style.setProperty('--reflet-y', `${py * 100}%`);
        };
        const quitter = () => {
          versRx(0);
          versRy(0);
        };
        this.el.addEventListener('pointermove', bouger);
        this.el.addEventListener('pointerleave', quitter);
        this.nettoyer = () => {
          this.el.removeEventListener('pointermove', bouger);
          this.el.removeEventListener('pointerleave', quitter);
          gsap.killTweensOf(this.el);
        };
      });
    });
  }

  ngOnDestroy(): void {
    this.nettoyer?.();
  }
}
