import { Directive, ElementRef, OnDestroy, afterNextRender, inject, input } from '@angular/core';
import { AnimationService, gsap } from '../../services/animation.service';

export type StyleApparition = 'monter' | 'fondu' | 'gauche' | 'droite' | 'zoom' | 'rideau' | 'rideau-gauche';

/**
 * Fait apparaître l'élément quand il entre dans l'écran.
 *   <div appApparition>                    monte en fondu
 *   <img appApparition="rideau">           se dévoile de bas en haut (clip-path)
 *   <p appApparition="gauche" [apparitionDelai]="0.2">
 */
@Directive({ selector: '[appApparition]' })
export class ApparitionDirective implements OnDestroy {
  readonly appApparition = input<StyleApparition | ''>('monter');
  readonly apparitionDelai = input(0);
  readonly apparitionDuree = input(1.1);

  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);
  private ctx?: gsap.Context;

  constructor() {
    afterNextRender(() => {
      if (this.animation.sobre) return;
      this.animation.horsZone(() => {
        this.ctx = gsap.context(() => this.jouer());
      });
    });
  }

  private jouer(): void {
    const style = this.appApparition() || 'monter';
    const commun = {
      duration: this.apparitionDuree(),
      delay: this.apparitionDelai(),
      ease: 'hidjra',
      scrollTrigger: { trigger: this.el, start: 'top 88%', once: true },
    };

    switch (style) {
      case 'fondu':
        gsap.from(this.el, { ...commun, autoAlpha: 0 });
        break;
      case 'gauche':
        gsap.from(this.el, { ...commun, autoAlpha: 0, x: -60 });
        break;
      case 'droite':
        gsap.from(this.el, { ...commun, autoAlpha: 0, x: 60 });
        break;
      case 'zoom':
        gsap.from(this.el, { ...commun, autoAlpha: 0, scale: 0.86 });
        break;
      case 'rideau':
        gsap.fromTo(
          this.el,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          { ...commun, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'rideau' },
        );
        break;
      case 'rideau-gauche':
        gsap.fromTo(
          this.el,
          { clipPath: 'inset(0% 100% 0% 0%)' },
          { ...commun, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'rideau' },
        );
        break;
      default:
        gsap.from(this.el, { ...commun, autoAlpha: 0, y: 70 });
    }
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
