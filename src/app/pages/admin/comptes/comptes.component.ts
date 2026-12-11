import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Utilisateur } from '../../../models/api.model';
import { AdminService, messageErreur } from '../../../services/admin.service';
import { AuthentificationService } from '../../../services/authentification.service';
import { IconeComponent } from '../../../shared/composants/icone/icone.component';

/** Les membres de l'équipe qui ont accès à l'administration, et son propre mot de passe. */
@Component({
  selector: 'app-comptes',
  imports: [DatePipe, FormsModule, IconeComponent],
  templateUrl: './comptes.component.html',
  styles: `
    .co-grille { display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 18px; align-items: start; }
    .co-grille form { display: grid; gap: 14px; }
    @media (max-width: 1080px) { .co-grille { grid-template-columns: 1fr; } }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComptesComponent {
  private readonly admin = inject(AdminService);
  readonly auth = inject(AuthentificationService);

  readonly comptes = signal<Utilisateur[] | null>(null);
  readonly erreur = signal('');
  readonly succes = signal('');

  nouveau = { nom: '', email: '', motDePasse: '' };
  readonly erreurNouveau = signal('');
  readonly creation = signal(false);

  mdp = { actuel: '', nouveau: '', confirmation: '' };
  readonly erreurMdp = signal('');
  readonly succesMdp = signal('');

  constructor() {
    this.charger();
  }

  async creer(): Promise<void> {
    const n = this.nouveau;
    if (!n.nom.trim() || !n.email.trim() || n.motDePasse.length < 8) {
      this.erreurNouveau.set('Nom, e-mail et mot de passe (8 caractères au moins) sont obligatoires.');
      return;
    }
    this.creation.set(true);
    this.erreurNouveau.set('');
    try {
      await this.admin.creerCompte(n.nom.trim(), n.email.trim(), n.motDePasse);
      this.succes.set(`Compte créé pour ${n.email.trim()}. Transmettez-lui son mot de passe de vive voix.`);
      this.nouveau = { nom: '', email: '', motDePasse: '' };
      await this.charger();
    } catch (e) {
      this.erreurNouveau.set(messageErreur(e));
    } finally {
      this.creation.set(false);
    }
  }

  async basculer(u: Utilisateur): Promise<void> {
    try {
      await this.admin.basculerCompte(u.id);
      await this.charger();
    } catch (e) {
      this.erreur.set(messageErreur(e));
    }
  }

  async supprimer(u: Utilisateur): Promise<void> {
    if (!confirm(`Supprimer le compte de ${u.nom} (${u.email}) ?`)) return;
    try {
      await this.admin.supprimerCompte(u.id);
      await this.charger();
    } catch (e) {
      this.erreur.set(messageErreur(e));
    }
  }

  async changerMotDePasse(): Promise<void> {
    this.succesMdp.set('');
    if (this.mdp.nouveau.length < 8) {
      this.erreurMdp.set('Le nouveau mot de passe doit faire 8 caractères au moins.');
      return;
    }
    if (this.mdp.nouveau !== this.mdp.confirmation) {
      this.erreurMdp.set('La confirmation ne correspond pas.');
      return;
    }
    try {
      await this.admin.changerMotDePasse(this.mdp.actuel, this.mdp.nouveau);
      this.erreurMdp.set('');
      this.succesMdp.set('Mot de passe changé.');
      this.mdp = { actuel: '', nouveau: '', confirmation: '' };
    } catch (e) {
      this.erreurMdp.set(messageErreur(e));
    }
  }

  private async charger(): Promise<void> {
    try {
      this.comptes.set(await this.admin.comptes());
    } catch (e) {
      this.erreur.set(messageErreur(e));
    }
  }
}
