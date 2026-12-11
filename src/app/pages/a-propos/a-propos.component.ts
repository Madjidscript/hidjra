import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ContenuService } from '../../services/contenu.service';
import { AppelActionComponent } from '../../shared/composants/appel-action/appel-action.component';
import { EnTetePageComponent } from '../../shared/composants/en-tete-page/en-tete-page.component';
import { EtoileComponent } from '../../shared/composants/etoile/etoile.component';
import { IconeComponent } from '../../shared/composants/icone/icone.component';
import { ApparitionDirective } from '../../shared/directives/apparition.directive';
import { CascadeDirective } from '../../shared/directives/cascade.directive';
import { CompteurDirective } from '../../shared/directives/compteur.directive';
import { ParallaxeDirective } from '../../shared/directives/parallaxe.directive';
import { TexteDecoupeDirective } from '../../shared/directives/texte-decoupe.directive';

@Component({
  selector: 'app-a-propos',
  imports: [
    RouterLink,
    AppelActionComponent,
    EnTetePageComponent,
    EtoileComponent,
    IconeComponent,
    ApparitionDirective,
    CascadeDirective,
    CompteurDirective,
    ParallaxeDirective,
    TexteDecoupeDirective,
  ],
  templateUrl: './a-propos.component.html',
  styleUrl: './a-propos.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AProposComponent {
  readonly contenu = inject(ContenuService);

  readonly valeurs = [
    { icone: 'medaille', titre: '10 ans d’expertise', texte: 'Une longue expérience dans l’organisation de pèlerinages.' },
    { icone: 'tarif', titre: 'Avantages tarifaires', texte: 'La réactivité d’experts, à un prix très avantageux.' },
    { icone: 'ecoute', titre: 'À votre écoute', texte: 'Des conseillers à vos côtés tout au long du voyage.' },
    { icone: 'bouclier', titre: 'Agréée par l’État', texte: 'Une agence reconnue, des fonds sécurisés sur compte séquestre.' },
  ];

  readonly services = [
    {
      titre: 'Hadj',
      texte: 'Démarches administratives, organisation du voyage, hébergement et encadrement spirituel pour un séjour serein et sécurisé.',
      image: 'images/hadj-2025.jpg',
      route: '/hadj',
    },
    {
      titre: 'Oumra',
      texte: 'Des offres adaptées à vos besoins et à votre budget, un suivi personnalisé et une assistance pendant tout le séjour.',
      image: 'images/kaaba-1.png',
      route: '/oumra',
    },
    {
      titre: 'Billetterie',
      texte: 'Vos billets d’avion vers toutes les destinations, à des tarifs compétitifs, avec une prise en charge rapide.',
      image: 'images/billet-avion.jpg',
      route: '/billetterie',
    },
  ];
}
