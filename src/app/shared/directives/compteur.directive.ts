import { Directive, ElementRef, OnDestroy, afterNextRender, inject, input } from '@angular/core';
import { AnimationService, gsap } from '../../services/animation.service';

/**
 * Fait défiler un nombre de 0 à sa valeur quand il apparaît.
 *   <span [appCompteur]="10"></span>
 */
@Directive({ selector: '[appCompteur]' })
export class CompteurDirective implements OnDestroy {
  readonly appCompteur = input.required<number>();
  readonly compteurDuree = input(2.2);

  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);
  private ctx?: gsap.Context;

  constructor() {
    afterNextRender(() => {
      const cible = this.appCompteur();
      this.el.textContent = String(cible);
      if (this.animation.sobre) return;
      this.animation.horsZone(() => {
        this.ctx = gsap.context(() => {
          const valeur = { n: 0 };
          this.el.textContent = '0';
          gsap.to(valeur, {
            n: cible,
            duration: this.compteurDuree(),
            ease: 'power3.out',
            scrollTrigger: { trigger: this.el, start: 'top 90%', once: true },
            onUpdate: () => (this.el.textContent = String(Math.round(valeur.n))),
          });
        });
      });
    });
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
