import { Directive, ElementRef, OnDestroy, afterNextRender, inject, input } from '@angular/core';
import { AnimationService, gsap } from '../../services/animation.service';

/**
 * Décale l'élément pendant le défilement : la profondeur d'une image dans son cadre.
 *   <img appParallaxe>              glisse de -12 % à +12 %
 *   <img [appParallaxe]="25">       plus marqué
 * Mettre l'élément dans un parent en overflow: hidden un peu plus petit que lui.
 */
@Directive({ selector: '[appParallaxe]' })
export class ParallaxeDirective implements OnDestroy {
  readonly appParallaxe = input<number | ''>(12);

  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);
  private ctx?: gsap.Context;

  constructor() {
    afterNextRender(() => {
      if (this.animation.sobre) return;
      const amplitude = Number(this.appParallaxe()) || 12;
      this.animation.horsZone(() => {
        this.ctx = gsap.context(() => {
          gsap.fromTo(
            this.el,
            { yPercent: -amplitude },
            {
              yPercent: amplitude,
              ease: 'none',
              scrollTrigger: {
                trigger: this.el.parentElement ?? this.el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          );
        });
      });
    });
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
