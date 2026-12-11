import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DemandeDetail, StatutDemande } from '../../../models/api.model';
import { AdminService, STATUTS, libelleStatut, messageErreur } from '../../../services/admin.service';
import { IconeComponent } from '../../../shared/composants/icone/icone.component';

/** Une demande en entier : le formulaire rempli, le contact rapide, le statut et une note interne. */
@Component({
  selector: 'app-demande-detail',
  imports: [DatePipe, FormsModule, RouterLink, IconeComponent],
  templateUrl: './demande-detail.component.html',
  styles: `
    .dd-grille { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 18px; align-items: start; }
    .dd-section + .dd-section { margin-top: 22px; }
    .dd-section h3 { margin-bottom: 10px; font-size: 12px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: var(--bleu); }
    .dd-ligne { display: grid; grid-template-columns: 200px 1fr; gap: 12px; padding: 9px 0; border-bottom: 1px dashed #e2e8f0; }
    .dd-ligne dt { color: var(--texte-doux); }
    .dd-ligne dd { font-weight: 500; white-space: pre-wrap; overflow-wrap: anywhere; }
    .dd-contact { display: grid; gap: 8px; }
    .dd-contact .a-bouton { justify-content: flex-start; width: 100%; }
    .dd-collant { position: sticky; top: 88px; display: grid; gap: 18px; }
    .dd-statuts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .dd-statut { height: 40px; border: 1px solid #e2e8f0; border-radius: 12px; background: #fff; font: inherit; font-size: 13px; font-weight: 600; color: var(--texte-doux); }
    .dd-statut.actif { border-color: var(--nuit); background: var(--nuit); color: #fff; }
    .dd-meta { display: grid; gap: 4px; font-size: 12.5px; color: var(--texte-doux); }
    @media (max-width: 1080px) { .dd-grille { grid-template-columns: 1fr; } .dd-collant { position: static; } }
    @media (max-width: 600px) { .dd-ligne { grid-template-columns: 1fr; gap: 2px; } }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DemandeDetailComponent {
  /** Fourni par l'adresse /admin/demandes/:id */
  readonly id = input.required<string>();

  private readonly admin = inject(AdminService);
  private readonly router = inject(Router);

  readonly demande = signal<DemandeDetail | null>(null);
  readonly erreur = signal('');
  readonly message = signal('');
  readonly enregistrement = signal(false);
  readonly statuts = STATUTS;
  readonly libelleStatut = libelleStatut;

  statut: StatutDemande = 'NOUVELLE';
  note = '';

  constructor() {
    effect(() => this.charger(Number(this.id())));
  }

  /** Numéro au format international pour WhatsApp (0707... ivoirien → 225 0707...). */
  whatsapp(d: DemandeDetail): string {
    let n = (d.telephone ?? '').replace(/\D/g, '');
    if (n.length === 10) n = `225${n}`;
    const texte = `Bonjour ${d.nom}, ici Hidjra Voyages. Nous revenons vers vous au sujet de votre demande ${d.reference}.`;
    return `https://wa.me/${n}?text=${encodeURIComponent(texte)}`;
  }

  async enregistrer(): Promise<void> {
    const d = this.demande();
    if (!d) return;
    this.enregistrement.set(true);
    this.message.set('');
    try {
      this.demande.set(await this.admin.mettreAJourDemande(d.id, this.statut, this.note));
      this.message.set('Modifications enregistrées.');
    } catch (e) {
      this.erreur.set(messageErreur(e));
    } finally {
      this.enregistrement.set(false);
    }
  }

  async supprimer(): Promise<void> {
    const d = this.demande();
    if (!d || !confirm(`Supprimer définitivement la demande ${d.reference} ? Cette action est irréversible.`)) return;
    try {
      await this.admin.supprimerDemande(d.id);
      this.router.navigate(['/admin/demandes']);
    } catch (e) {
      this.erreur.set(messageErreur(e));
    }
  }

  imprimer(): void {
    window.print();
  }

  private async charger(id: number): Promise<void> {
    try {
      const d = await this.admin.demande(id);
      this.demande.set(d);
      this.statut = d.statut;
      this.note = d.noteInterne ?? '';
      // Ouvrir une demande nouvelle la passe « en cours » : l'agence sait qu'elle a été vue.
      if (d.statut === 'NOUVELLE') {
        this.statut = 'EN_COURS';
        this.demande.set(await this.admin.mettreAJourDemande(d.id, 'EN_COURS', this.note));
      }
    } catch (e) {
      this.erreur.set(messageErreur(e));
    }
  }
}
