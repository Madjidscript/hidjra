import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContenuService } from '../../../services/contenu.service';
import { AnimationService, gsap } from '../../../services/animation.service';
import { MagnetiqueDirective } from '../../directives/magnetique.directive';
import { TexteDecoupeDirective } from '../../directives/texte-decoupe.directive';
import { IconeComponent } from '../icone/icone.component';

/**
 * Le dernier mot de chaque page : « Prêt à commencer votre pèlerinage ? ».
 * Le bloc s'élargit en arrivant (ses coins s'arrondissent en s'ouvrant),
 * une lueur d'or suit la souris et les boutons sont aimantés.
 */
@Component({
  selector: 'app-appel-action',
  imports: [RouterLink, IconeComponent, MagnetiqueDirective, TexteDecoupeDirective],
  templateUrl: './appel-action.component.html',
  styleUrl: './appel-action.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppelActionComponent implements OnDestroy {
  readonly contenu = inject(ContenuService);
  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);
  private ctx?: gsap.Context;
  private nettoyer?: () => void;

  constructor() {
    afterNextRender(() => {
      if (this.animation.sobre) return;
      this.animation.horsZone(() => {
        const bloc = this.el.querySelector('.bloc') as HTMLElement;
        this.ctx = gsap.context(() => {
          gsap.fromTo(
            bloc,
            { clipPath: 'inset(12% 8% 12% 8% round 60px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 32px)',
              ease: 'none',
              scrollTrigger: { trigger: this.el, start: 'top bottom', end: 'top 25%', scrub: 1 },
            },
          );
        });
        const lueurX = gsap.quickTo(bloc, '--lueur-x', { duration: 0.8, ease: 'power3' });
        const lueurY = gsap.quickTo(bloc, '--lueur-y', { duration: 0.8, ease: 'power3' });
        const bouger = (e: PointerEvent) => {
          const r = bloc.getBoundingClientRect();
          lueurX(((e.clientX - r.left) / r.width) * 100);
          lueurY(((e.clientY - r.top) / r.height) * 100);
        };
        bloc.addEventListener('pointermove', bouger);
        this.nettoyer = () => bloc.removeEventListener('pointermove', bouger);
      });
    });
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
    this.nettoyer?.();
  }
}
