import { Directive, ElementRef, OnDestroy, afterNextRender, inject, input } from '@angular/core';
import { AnimationService, gsap } from '../../services/animation.service';

/**
 * Le bouton est attiré par la souris quand elle s'approche, puis revient avec un léger rebond.
 *   <a class="bouton" appMagnetique>
 */
@Directive({ selector: '[appMagnetique]' })
export class MagnetiqueDirective implements OnDestroy {
  readonly appMagnetique = input<number | ''>(0.35);

  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);
  private nettoyer?: () => void;

  constructor() {
    afterNextRender(() => {
      if (this.animation.sobre || !this.animation.pointeurFin) return;
      const force = Number(this.appMagnetique()) || 0.35;
      this.animation.horsZone(() => {
        const versX = gsap.quickTo(this.el, 'x', { duration: 0.6, ease: 'power3.out' });
        const versY = gsap.quickTo(this.el, 'y', { duration: 0.6, ease: 'power3.out' });

        const bouger = (e: PointerEvent) => {
          const r = this.el.getBoundingClientRect();
          versX((e.clientX - (r.left + r.width / 2)) * force);
          versY((e.clientY - (r.top + r.height / 2)) * force);
        };
        const quitter = () => {
          gsap.to(this.el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.4)' });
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
