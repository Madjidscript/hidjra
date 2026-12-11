import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DemandeResume, Page, StatutDemande, TypeDemande } from '../../../models/api.model';
import {
  AdminService,
  FiltresDemandes,
  STATUTS,
  TYPES_DEMANDE,
  libelleStatut,
  messageErreur,
} from '../../../services/admin.service';
import { IconeComponent } from '../../../shared/composants/icone/icone.component';

/** La liste des demandes, filtrable par type, statut et recherche libre. Les filtres vivent dans l'adresse. */
@Component({
  selector: 'app-demandes',
  imports: [DatePipe, FormsModule, IconeComponent],
  templateUrl: './demandes.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemandesComponent {
  private readonly admin = inject(AdminService);
  private readonly route = inject(ActivatedRoute);
  readonly router = inject(Router);

  readonly types = TYPES_DEMANDE;
  readonly statuts = STATUTS;
  readonly libelleStatut = libelleStatut;

  readonly page = signal<Page<DemandeResume> | null>(null);
  readonly erreur = signal('');
  readonly exportEnCours = signal(false);

  filtres: Required<FiltresDemandes> = { type: '', statut: '', recherche: '', page: 0, taille: 20 };
  private minuterie?: ReturnType<typeof setTimeout>;

  constructor() {
    this.route.queryParamMap.subscribe((p) => {
      this.filtres = {
        ...this.filtres,
        type: (p.get('type') as TypeDemande) ?? '',
        statut: (p.get('statut') as StatutDemande) ?? '',
        recherche: p.get('recherche') ?? '',
        page: Number(p.get('page') ?? 0),
      };
      this.charger();
    });
  }

  /** Met les filtres dans l'adresse (le rechargement suit). */
  appliquer(changement: Partial<FiltresDemandes>): void {
    const f = { ...this.filtres, page: 0, ...changement };
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        type: f.type || null,
        statut: f.statut || null,
        recherche: f.recherche?.trim() || null,
        page: f.page || null,
      },
    });
  }

  rechercher(): void {
    clearTimeout(this.minuterie);
    this.minuterie = setTimeout(() => this.appliquer({ recherche: this.filtres.recherche }), 350);
  }

  async exporter(): Promise<void> {
    this.exportEnCours.set(true);
    try {
      await this.admin.exporterDemandes({ type: this.filtres.type, statut: this.filtres.statut, recherche: this.filtres.recherche });
    } catch (e) {
      this.erreur.set(messageErreur(e));
    } finally {
      this.exportEnCours.set(false);
    }
  }

  private async charger(): Promise<void> {
    try {
      this.erreur.set('');
      this.page.set(await this.admin.demandes(this.filtres));
    } catch (e) {
      this.erreur.set(messageErreur(e));
    }
  }
}
