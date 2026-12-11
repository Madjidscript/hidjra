import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContenuService } from '../../services/contenu.service';
import { AnimationService, SplitText, gsap } from '../../services/animation.service';
import { IconeComponent } from '../../shared/composants/icone/icone.component';
import { CascadeDirective } from '../../shared/directives/cascade.directive';
import { MagnetiqueDirective } from '../../shared/directives/magnetique.directive';

/**
 * Pied de page : coordonnées, horaires, réseaux. Tout en bas, le nom HIDJRA
 * monte lettre à lettre au rythme du défilement, comme une signature.
 */
@Component({
  selector: 'app-pied-de-page',
  imports: [RouterLink, IconeComponent, CascadeDirective, MagnetiqueDirective],
  templateUrl: './pied-de-page.component.html',
  styleUrl: './pied-de-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PiedDePageComponent implements OnDestroy {
  readonly contenu = inject(ContenuService);
  private readonly animation = inject(AnimationService);
  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  readonly annee = new Date().getFullYear();
  private ctx?: gsap.Context;

  constructor() {
    afterNextRender(async () => {
      if (this.animation.sobre) return;
      await document.fonts.ready;
      this.animation.horsZone(() => {
        this.ctx = gsap.context(() => {
          const signature = this.el.querySelector('.signature') as HTMLElement;
          const decoupe = SplitText.create(signature, { type: 'chars', mask: 'chars' });
          gsap.from(decoupe.chars, {
            yPercent: 100,
            ease: 'none',
            stagger: 0.05,
            scrollTrigger: { trigger: signature, start: 'top bottom', end: 'bottom bottom', scrub: 1 },
          });
        });
      });
    });
  }

  remonter(): void {
    this.animation.defilerVers(0);
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
