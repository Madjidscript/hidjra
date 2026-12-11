import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  inject,
  input,
  signal,
} from '@angular/core';
import { AnimationService } from '../../../services/animation.service';

interface Unite {
  libelle: string;
  chiffres: string[];
}

/**
 * Compte à rebours jusqu'à une date. Chaque chiffre qui change roule depuis le haut.
 *   <app-compte-a-rebours [cible]="hadj.depart" titre="Départ probable · 01 mai 2027" />
 */
@Component({
  selector: 'app-compte-a-rebours',
  template: `
    <p class="titre">{{ titre() }}</p>
    <div class="unites">
      @for (u of unites(); track u.libelle) {
        <div class="unite">
          <div class="chiffres">
            @for (c of u.chiffres; track $index + '-' + c) {
              <span class="chiffre">{{ c }}</span>
            }
          </div>
          <span class="libelle">{{ u.libelle }}</span>
        </div>
      }
    </div>
  `,
  styleUrl: './compte-a-rebours.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompteAReboursComponent {
  readonly cible = input.required<Date>();
  readonly titre = input('');

  private readonly animation = inject(AnimationService);
  private readonly destruction = inject(DestroyRef);
  readonly unites = signal<Unite[]>([]);

  constructor() {
    afterNextRender(() => {
      this.calculer();
      const minuteur = this.animation.horsZone(() => setInterval(() => this.calculer(), 1000));
      this.destruction.onDestroy(() => clearInterval(minuteur));
    });
  }

  private calculer(): void {
    const reste = Math.max(0, this.cible().getTime() - Date.now());
    const s = Math.floor(reste / 1000);
    const valeurs: [string, number, number][] = [
      ['Jours', Math.floor(s / 86400), 3],
      ['Heures', Math.floor((s % 86400) / 3600), 2],
      ['Minutes', Math.floor((s % 3600) / 60), 2],
      ['Secondes', s % 60, 2],
    ];
    this.unites.set(
      valeurs.map(([libelle, n, taille]) => ({ libelle, chiffres: String(n).padStart(taille, '0').split('') })),
    );
  }
}
