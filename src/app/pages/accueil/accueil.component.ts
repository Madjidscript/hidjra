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
import { AnimationService, ScrollTrigger, gsap } from '../../services/animation.service';
import { AppelActionComponent } from '../../shared/composants/appel-action/appel-action.component';
import { BandeauDefilantComponent } from '../../shared/composants/bandeau-defilant/bandeau-defilant.component';
import { CompteAReboursComponent } from '../../shared/composants/compte-a-rebours/compte-a-rebours.component';
import { EditionsComponent } from '../../shared/composants/editions/editions.component';
import { EtoileComponent } from '../../shared/composants/etoile/etoile.component';
import { FormulesComponent, GroupeFormules } from '../../shared/composants/formules/formules.component';
import { IconeComponent } from '../../shared/composants/icone/icone.component';
import { ParcoursComponent } from '../../shared/composants/parcours/parcours.component';
import { PrestationsComponent } from '../../shared/composants/prestations/prestations.component';
import { ApparitionDirective } from '../../shared/directives/apparition.directive';
import { CascadeDirective } from '../../shared/directives/cascade.directive';
import { CompteurDirective } from '../../shared/directives/compteur.directive';
import { InclinaisonDirective } from '../../shared/directives/inclinaison.directive';
import { MagnetiqueDirective } from '../../shared/directives/magnetique.directive';
import { ParallaxeDirective } from '../../shared/directives/parallaxe.directive';
import { TexteDecoupeDirective } from '../../shared/directives/texte-decoupe.directive';

@Component({
  selector: 'app-accueil',
  imports: [
    RouterLink,
    AppelActionComponent,
    BandeauDefilantComponent,
    CompteAReboursComponent,
    EditionsComponent,
    EtoileComponent,
    FormulesComponent,
    IconeComponent,
    ParcoursComponent,
    PrestationsComponent,
    ApparitionDirective,
    CascadeDirective,
    CompteurDirective,
    InclinaisonDirective,
    MagnetiqueDirective,
    ParallaxeDirective,
    TexteDecoupeDirective,
  ],
  templateUrl: './accueil.component.html',
  styleUrl: './accueil.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccueilComponent implements OnDestroy {
  readonly contenu = inject(ContenuService);
  private readonly animation = inject(AnimationService);
  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private ctx?: gsap.Context;

  readonly groupes: GroupeFormules[] = [
    { nom: 'Hadj', formules: this.contenu.formulesHadj },
    { nom: 'Oumra', formules: this.contenu.formulesOumra },
  ];

  readonly motsBandeau = [`Hadj ${this.contenu.hadj.annee}`, 'Oumra Ramadan', 'Billetterie', 'Assistance visa', 'Hôtels', 'Encadrement religieux'];
  readonly motsBandeau2 = ['La Mecque', 'Médine', 'Abidjan', 'Arafat', 'Mina', 'Muzdalifa'];

  readonly atouts = [
    {
      icone: 'medaille',
      titre: '10 ans d’expertise',
      texte: 'Une longue expérience dans l’organisation des pèlerinages, et des encadreurs qui connaissent chaque étape.',
    },
    {
      icone: 'tarif',
      titre: 'Avantages tarifaires',
      texte: 'La réactivité et l’efficacité d’experts pour concrétiser votre voyage, à des conditions très avantageuses.',
    },
    {
      icone: 'ecoute',
      titre: 'À votre écoute',
      texte: 'Nos conseillers vous accompagnent tout au long de votre voyage, avant le départ comme sur place.',
    },
  ];

  constructor() {
    afterNextRender(async () => {
      if (this.animation.sobre) return;
      const q = (s: string) => this.el.querySelector(s) as HTMLElement;
      const entree = this.el.querySelectorAll('.heros [data-entree]');
      gsap.set(entree, { autoAlpha: 0, y: 30 });
      gsap.set(q('.heros-image'), { scale: 1.35 });

      await this.animation.attendreIntro();

      this.animation.horsZone(() => {
        this.ctx = gsap.context(() => {
          // Entrée : la photo se dézoome, puis les éléments arrivent un à un
          gsap
            .timeline({ defaults: { ease: 'hidjra' } })
            .to(q('.heros-image'), { scale: 1.06, duration: 2.8 }, 0)
            .from(q('.heros-voile'), { opacity: 0.4, duration: 2 }, 0)
            .to(entree, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1 }, 0.5)
            .from(q('.indicateur-trait'), { scaleY: 0, transformOrigin: 'top', duration: 1 }, 1.2);

          // Sortie au défilement : la photo s'enfonce, le texte s'élève et s'efface
          const sortie = { trigger: q('.heros'), start: 'top top', end: 'bottom top', scrub: true };
          gsap.to(q('.heros-image'), { yPercent: 22, ease: 'none', scrollTrigger: sortie });
          gsap.to(q('.heros-contenu'), { yPercent: -35, autoAlpha: 0, ease: 'none', scrollTrigger: sortie });
          gsap.to(q('.heros-bas'), { yPercent: -60, autoAlpha: 0, ease: 'none', scrollTrigger: { ...sortie, end: '40% top' } });

          // Le badge tourne, plus vite quand on défile
          const badge = gsap.to(q('.badge-texte'), { rotation: 360, duration: 22, ease: 'none', repeat: -1 });
          ScrollTrigger.create({
            trigger: q('.presentation'),
            start: 'top bottom',
            end: 'bottom top',
            onUpdate: (st) => {
              gsap.to(badge, { timeScale: 1 + Math.min(5, Math.abs(st.getVelocity()) / 250), duration: 0.2, overwrite: true });
              gsap.to(badge, { timeScale: 1, duration: 1.2, delay: 0.2, ease: 'power2.out' });
            },
          });
        }, this.el);
      });
    });
  }

  defilerVersSuite(): void {
    this.animation.defilerVers('#suite');
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
