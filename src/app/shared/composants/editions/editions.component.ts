import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  inject,
  input,
  signal,
} from '@angular/core';
import { Edition } from '../../../models/contenu.model';
import { AnimationService, gsap } from '../../../services/animation.service';
import { CascadeDirective } from '../../directives/cascade.directive';
import { IconeComponent } from '../icone/icone.component';

/**
 * Liste des éditions passées. Sur ordinateur, survoler une ligne fait flotter
 * sa photo, qui suit la souris en s'inclinant selon la vitesse.
 * Sur mobile, la vignette est affichée dans la ligne.
 */
@Component({
  selector: 'app-editions',
  imports: [IconeComponent, CascadeDirective],
  templateUrl: './editions.component.html',
  styleUrl: './editions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditionsComponent implements OnDestroy {
  readonly editions = input.required<Edition[]>();

  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);
  readonly survolee = signal(-1);
  private nettoyer?: () => void;

  constructor() {
    afterNextRender(() => {
      if (this.animation.sobre || !this.animation.pointeurFin) return;
      this.animation.horsZone(() => {
        const apercu = this.el.querySelector('.apercu') as HTMLElement;
        const versX = gsap.quickTo(apercu, 'x', { duration: 0.7, ease: 'power3' });
        const versY = gsap.quickTo(apercu, 'y', { duration: 0.7, ease: 'power3' });
        const versR = gsap.quickTo(apercu, 'rotation', { duration: 0.9, ease: 'power3' });
        let dernierX = 0;

        const bouger = (e: PointerEvent) => {
          const r = this.el.getBoundingClientRect();
          versX(e.clientX - r.left);
          versY(e.clientY - r.top);
          versR(gsap.utils.clamp(-12, 12, (e.clientX - dernierX) * 0.6));
          dernierX = e.clientX;
        };
        this.el.addEventListener('pointermove', bouger);
        this.nettoyer = () => this.el.removeEventListener('pointermove', bouger);
      });
    });
  }

  ngOnDestroy(): void {
    this.nettoyer?.();
  }
}
