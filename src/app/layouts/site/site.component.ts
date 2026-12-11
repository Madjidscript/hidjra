import { ChangeDetectionStrategy, Component, OnDestroy, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EnTeteComponent } from '../en-tete/en-tete.component';
import { PiedDePageComponent } from '../pied-de-page/pied-de-page.component';
import { AnimationService } from '../../services/animation.service';
import { ContenuService } from '../../services/contenu.service';
import { CurseurComponent } from '../../shared/composants/curseur/curseur.component';
import { IconeComponent } from '../../shared/composants/icone/icone.component';
import { PrechargeurComponent } from '../../shared/composants/prechargeur/prechargeur.component';

/**
 * La coquille du site public : préchargeur, curseur, en-tête, défilement amorti, pied de page.
 * L'administration (/admin) a la sienne, sans aucun de ces effets.
 */
@Component({
  selector: 'app-site',
  imports: [RouterOutlet, EnTeteComponent, PiedDePageComponent, PrechargeurComponent, CurseurComponent, IconeComponent],
  templateUrl: './site.component.html',
  styleUrl: './site.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteComponent implements OnDestroy {
  readonly contenu = inject(ContenuService);
  private readonly animation = inject(AnimationService);

  constructor() {
    afterNextRender(() => this.animation.demarrerDefilement());
  }

  ngOnDestroy(): void {
    this.animation.arreterDefilement();
  }
}
