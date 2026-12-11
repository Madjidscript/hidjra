import { RouterLink } from '@angular/router';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ContenuService } from '../../services/contenu.service';
import { BandeauDefilantComponent } from '../../shared/composants/bandeau-defilant/bandeau-defilant.component';
import { EnTetePageComponent } from '../../shared/composants/en-tete-page/en-tete-page.component';
import { IconeComponent } from '../../shared/composants/icone/icone.component';
import { ApparitionDirective } from '../../shared/directives/apparition.directive';
import { MagnetiqueDirective } from '../../shared/directives/magnetique.directive';
import { ParallaxeDirective } from '../../shared/directives/parallaxe.directive';
import { TexteDecoupeDirective } from '../../shared/directives/texte-decoupe.directive';

@Component({
  selector: 'app-billetterie',
  imports: [
    RouterLink,
    BandeauDefilantComponent,
    EnTetePageComponent,
    IconeComponent,
    ApparitionDirective,
    MagnetiqueDirective,
    ParallaxeDirective,
    TexteDecoupeDirective,
  ],
  templateUrl: './billetterie.component.html',
  styleUrl: './billetterie.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BilletterieComponent {
  readonly contenu = inject(ContenuService);
  readonly mots = ['Billets d’avion', 'Hôtels', 'Assistance visa', 'Conseil', 'Toutes destinations'];
}
