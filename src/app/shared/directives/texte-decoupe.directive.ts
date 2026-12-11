import { Directive, ElementRef, OnDestroy, afterNextRender, inject, input } from '@angular/core';
import { AnimationService, SplitText, gsap } from '../../services/animation.service';

export type ModeDecoupe = 'lignes' | 'mots' | 'lettres' | 'lecture';

/**
 * Découpe un texte (SplitText) et l'anime :
 *  - lignes  : dans chaque ligne masquée, les mots basculent en 3D (titres de section) ;
 *  - mots    : les mots montent un à un ;
 *  - lettres : les lettres tombent en place (grands titres courts) ;
 *  - lecture : les mots s'allument au rythme du défilement (paragraphes manifestes).
 * [decoupeAuDemarrage]="true" attend la fin du préchargeur au lieu du défilement (héros).
 */
@Directive({ selector: '[appTexteDecoupe]' })
export class TexteDecoupeDirective implements OnDestroy {
  readonly appTexteDecoupe = input<ModeDecoupe | ''>('lignes');
  readonly decoupeAuDemarrage = input(false);
  readonly decoupeDelai = input(0);

  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);
  private decoupe?: SplitText;
  private ctx?: gsap.Context;
  private detruit = false;

  constructor() {
    afterNextRender(async () => {
      if (this.animation.sobre) return;
      // Découper avant le chargement des polices donnerait de mauvaises coupures de ligne.
      await document.fonts.ready;
      if (this.decoupeAuDemarrage()) {
        this.el.style.visibility = 'hidden';
        await this.animation.attendreIntro();
      }
      if (this.detruit) return;
      this.animation.horsZone(() => (this.ctx = gsap.context(() => this.preparer())));
    });
  }

  private preparer(): void {
    const mode = this.appTexteDecoupe() || 'lignes';
    const auDemarrage = this.decoupeAuDemarrage();
    const declencheur = auDemarrage
      ? undefined
      : { trigger: this.el, start: 'top 86%', once: true };
    this.el.style.visibility = '';

    if (mode === 'lecture') {
      this.decoupe = SplitText.create(this.el, { type: 'words', wordsClass: 'mot-lecture' });
      gsap.fromTo(
        this.decoupe.words,
        { opacity: 0.16 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: this.el, start: 'top 78%', end: 'bottom 45%', scrub: true },
        },
      );
      return;
    }

    if (mode === 'lettres') {
      this.decoupe = SplitText.create(this.el, { type: 'chars,words', mask: 'words', autoSplit: true,
        onSplit: (soi) =>
          gsap.from(soi.chars, {
            yPercent: 110,
            rotate: 8,
            duration: 1.1,
            ease: 'hidjra',
            stagger: 0.028,
            delay: this.decoupeDelai(),
            scrollTrigger: declencheur,
          }),
      });
      return;
    }

    // Titres : chaque ligne est masquée, et ses mots basculent en 3D depuis le bas,
    // l'un après l'autre, comme des panneaux qui se relèvent.
    this.decoupe = SplitText.create(this.el, {
      type: 'words,lines',
      mask: 'lines',
      linesClass: 'ligne-decoupee',
      autoSplit: true,
      onSplit: (soi) =>
        gsap.from(soi.words, {
          yPercent: 110,
          rotationX: -75,
          transformPerspective: 700,
          transformOrigin: '50% 100% -12px',
          opacity: 0,
          duration: 1.25,
          ease: 'hidjra',
          stagger: mode === 'mots' ? 0.04 : 0.065,
          delay: this.decoupeDelai(),
          scrollTrigger: declencheur,
        }),
    });
  }

  ngOnDestroy(): void {
    this.detruit = true;
    this.ctx?.revert();
    this.decoupe?.revert();
  }
}
