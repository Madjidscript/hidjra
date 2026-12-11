import { Directive, ElementRef, OnDestroy, afterNextRender, inject, input } from '@angular/core';
import { AnimationService, gsap } from '../../services/animation.service';

/**
 * Fait entrer les enfants l'un après l'autre quand le bloc arrive à l'écran :
 * chaque carte se redresse en 3D (elle bascule depuis l'arrière, comme une page qu'on lève).
 *   <ul appCascade>                         les <li> directs montent en cascade
 *   <div appCascade=".carte" [cascadeEcart]="0.15">
 */
@Directive({ selector: '[appCascade]' })
export class CascadeDirective implements OnDestroy {
  /** Sélecteur des éléments à animer ; vide = enfants directs. */
  readonly appCascade = input('');
  readonly cascadeEcart = input(0.09);
  readonly cascadeDecalage = input(50);

  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);
  private ctx?: gsap.Context;

  constructor() {
    afterNextRender(() => {
      if (this.animation.sobre) return;
      this.animation.horsZone(() => {
        this.ctx = gsap.context(() => {
          const cibles = this.appCascade()
            ? this.el.querySelectorAll(this.appCascade())
            : Array.from(this.el.children);
          gsap.from(cibles, {
            autoAlpha: 0,
            y: this.cascadeDecalage(),
            z: -90,
            rotationX: 24,
            transformPerspective: 1100,
            transformOrigin: '50% 100%',
            duration: 1.15,
            ease: 'hidjra',
            stagger: this.cascadeEcart(),
            clearProps: 'z,rotationX,transformPerspective',
            scrollTrigger: { trigger: this.el, start: 'top 85%', once: true },
          });
        });
      });
    });
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
