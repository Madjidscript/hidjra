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
import { TexteDecoupeDirective } from '../../directives/texte-decoupe.directive';
import { EtoileComponent } from '../etoile/etoile.component';

/**
 * Héros des pages intérieures : photo plein cadre qui se dézoome à l'entrée puis
 * glisse en parallaxe, titre qui monte ligne à ligne, étoile d'or en filigrane.
 * Les boutons se placent dans le contenu projeté.
 */
@Component({
  selector: 'app-en-tete-page',
  imports: [TexteDecoupeDirective, EtoileComponent],
  templateUrl: './en-tete-page.component.html',
  styleUrl: './en-tete-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnTetePageComponent implements OnDestroy {
  readonly surtitre = input('');
  readonly titre = input.required<string>();
  readonly accent = input('');
  readonly texte = input('');
  readonly image = input('');
  readonly arabe = input('');

  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);
  private ctx?: gsap.Context;

  constructor() {
    afterNextRender(async () => {
      if (this.animation.sobre) return;
      const fond = this.el.querySelector('.fond-image');
      const reste = this.el.querySelectorAll('.surtitre, .texte, .arabe, .actions');
      gsap.set(reste, { autoAlpha: 0, y: 30 });
      await this.animation.attendreIntro();
      this.animation.horsZone(() => {
        this.ctx = gsap.context(() => {
          if (fond) {
            gsap.fromTo(fond, { scale: 1.3 }, { scale: 1.08, duration: 2.4, ease: 'hidjra' });
            gsap.to(fond, {
              yPercent: 18,
              ease: 'none',
              scrollTrigger: { trigger: this.el, start: 'top top', end: 'bottom top', scrub: true },
            });
          }
          gsap.to(reste, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'hidjra', stagger: 0.12, delay: 0.35 });
          gsap.to(this.el.querySelector('.contenu'), {
            yPercent: -20,
            autoAlpha: 0.2,
            ease: 'none',
            scrollTrigger: { trigger: this.el, start: 'top top', end: 'bottom top', scrub: true },
          });
        });
      });
    });
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
