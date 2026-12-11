import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  inject,
  input,
} from '@angular/core';
import { Prestation } from '../../../models/contenu.model';
import { AnimationService, gsap } from '../../../services/animation.service';
import { IconeComponent } from '../icone/icone.component';

/**
 * Grille des prestations incluses. À l'apparition, chaque case monte
 * et son icône se dessine trait par trait.
 */
@Component({
  selector: 'app-prestations',
  imports: [IconeComponent],
  template: `
    <ul class="grille">
      @for (p of prestations(); track p.libelle; let i = $index) {
        <li class="case">
          <span class="indice">{{ (i + 1).toString().padStart(2, '0') }}</span>
          <app-icone [nom]="p.icone" [epaisseur]="1.2" />
          <span class="libelle">{{ p.libelle }}</span>
        </li>
      }
    </ul>
  `,
  styleUrl: './prestations.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrestationsComponent implements OnDestroy {
  readonly prestations = input.required<Prestation[]>();

  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);
  private ctx?: gsap.Context;

  constructor() {
    afterNextRender(() => {
      if (this.animation.sobre) return;
      this.animation.horsZone(() => {
        this.ctx = gsap.context(() => {
          const cases = this.el.querySelectorAll('.case');
          const traits = this.el.querySelectorAll('app-icone svg > *');
          const tl = gsap.timeline({ scrollTrigger: { trigger: this.el, start: 'top 82%', once: true } });
          tl.from(cases, { autoAlpha: 0, y: 40, duration: 0.9, ease: 'hidjra', stagger: 0.07 }).fromTo(
            traits,
            { drawSVG: '0%' },
            { drawSVG: '100%', duration: 1.4, ease: 'power2.inOut', stagger: 0.03 },
            0.2,
          );
        }, this.el);
      });
    });
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
