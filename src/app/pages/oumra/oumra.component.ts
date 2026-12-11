import { RouterLink } from '@angular/router';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  inject,
} from '@angular/core';
import { ContenuService } from '../../services/contenu.service';
import { AnimationService, gsap } from '../../services/animation.service';
import { AppelActionComponent } from '../../shared/composants/appel-action/appel-action.component';
import { EditionsComponent } from '../../shared/composants/editions/editions.component';
import { EnTetePageComponent } from '../../shared/composants/en-tete-page/en-tete-page.component';
import { FormulesComponent, GroupeFormules } from '../../shared/composants/formules/formules.component';
import { IconeComponent } from '../../shared/composants/icone/icone.component';
import { ListeCocheeComponent } from '../../shared/composants/liste-cochee/liste-cochee.component';
import { PrestationsComponent } from '../../shared/composants/prestations/prestations.component';
import { ApparitionDirective } from '../../shared/directives/apparition.directive';
import { InclinaisonDirective } from '../../shared/directives/inclinaison.directive';
import { MagnetiqueDirective } from '../../shared/directives/magnetique.directive';
import { TexteDecoupeDirective } from '../../shared/directives/texte-decoupe.directive';

@Component({
  selector: 'app-oumra',
  imports: [
    RouterLink,
    AppelActionComponent,
    EditionsComponent,
    EnTetePageComponent,
    FormulesComponent,
    IconeComponent,
    ListeCocheeComponent,
    PrestationsComponent,
    ApparitionDirective,
    InclinaisonDirective,
    MagnetiqueDirective,
    TexteDecoupeDirective,
  ],
  templateUrl: './oumra.component.html',
  styleUrl: './oumra.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OumraComponent implements OnDestroy {
  readonly contenu = inject(ContenuService);
  private readonly animation = inject(AnimationService);
  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private ctx?: gsap.Context;

  readonly groupes: GroupeFormules[] = [{ nom: 'Oumra Ramadan', formules: this.contenu.formulesOumra }];
  readonly etoiles = Array.from({ length: 70 }, () => ({
    x: Math.random() * 100,
    y: Math.random() * 100,
    t: Math.random() * 3 + 1,
    g: Math.random() > 0.85,
  }));
  readonly lanternes = [
    { x: 58, longueur: 120, taille: 1, delai: 0 },
    { x: 70, longueur: 200, taille: 1.25, delai: 0.6 },
    { x: 82, longueur: 90, taille: 0.85, delai: 1.1 },
  ];

  constructor() {
    afterNextRender(async () => {
      if (this.animation.sobre) return;
      const lune = this.el.querySelector('.lune');
      const lanternes = this.el.querySelectorAll('.lanterne');
      gsap.set(lune, { yPercent: 60, autoAlpha: 0 });
      gsap.set(lanternes, { yPercent: -120 });
      await this.animation.attendreIntro();
      this.animation.horsZone(() => {
        this.ctx = gsap.context(() => {
          // Le croissant se lève, les lanternes descendent puis se balancent
          gsap.to(lune, { yPercent: 0, autoAlpha: 1, duration: 2.6, ease: 'hidjra' });
          gsap.to(lanternes, { yPercent: 0, duration: 1.8, ease: 'elastic.out(1, 0.55)', stagger: 0.18, delay: 0.3 });
          lanternes.forEach((l, i) => {
            gsap.fromTo(
              l,
              { rotation: -4 },
              { rotation: 4, duration: 2.6 + i * 0.4, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.5 },
            );
          });
          gsap.to('.decor-oumra', {
            yPercent: 25,
            ease: 'none',
            scrollTrigger: { trigger: this.el, start: 'top top', end: '+=800', scrub: true },
          });
        }, this.el);
      });
    });
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
