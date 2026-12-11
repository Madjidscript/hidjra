import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ContenuService } from '../../services/contenu.service';
import { AppelActionComponent } from '../../shared/composants/appel-action/appel-action.component';
import { CompteAReboursComponent } from '../../shared/composants/compte-a-rebours/compte-a-rebours.component';
import { EditionsComponent } from '../../shared/composants/editions/editions.component';
import { EnTetePageComponent } from '../../shared/composants/en-tete-page/en-tete-page.component';
import { FormulesComponent, GroupeFormules } from '../../shared/composants/formules/formules.component';
import { IconeComponent } from '../../shared/composants/icone/icone.component';
import { ListeCocheeComponent } from '../../shared/composants/liste-cochee/liste-cochee.component';
import { ParcoursComponent } from '../../shared/composants/parcours/parcours.component';
import { PrestationsComponent } from '../../shared/composants/prestations/prestations.component';
import { ApparitionDirective } from '../../shared/directives/apparition.directive';
import { InclinaisonDirective } from '../../shared/directives/inclinaison.directive';
import { MagnetiqueDirective } from '../../shared/directives/magnetique.directive';
import { TexteDecoupeDirective } from '../../shared/directives/texte-decoupe.directive';

@Component({
  selector: 'app-hadj',
  imports: [
    DatePipe,
    RouterLink,
    AppelActionComponent,
    CompteAReboursComponent,
    EditionsComponent,
    EnTetePageComponent,
    FormulesComponent,
    IconeComponent,
    ListeCocheeComponent,
    ParcoursComponent,
    PrestationsComponent,
    ApparitionDirective,
    InclinaisonDirective,
    MagnetiqueDirective,
    TexteDecoupeDirective,
  ],
  templateUrl: './hadj.component.html',
  styleUrl: './hadj.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HadjComponent {
  readonly contenu = inject(ContenuService);
  readonly groupes: GroupeFormules[] = [
    { nom: `Hadj ${this.contenu.hadj.annee}`, formules: this.contenu.formulesHadj },
  ];

  /** Coordonnées du compte séquestre, réglables dans l'administration. */
  readonly sequestre = this.contenu.sequestre;
  readonly copie = signal(false);

  async copierRib(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.sequestre.rib);
      this.copie.set(true);
      setTimeout(() => this.copie.set(false), 2200);
    } catch {
      /* presse-papiers refusé : le numéro reste sélectionnable */
    }
  }
}
