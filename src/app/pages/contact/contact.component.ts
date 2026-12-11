import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { ContenuService } from '../../services/contenu.service';
import { DemandeService } from '../../services/demande.service';
import { EnTetePageComponent } from '../../shared/composants/en-tete-page/en-tete-page.component';
import { IconeComponent } from '../../shared/composants/icone/icone.component';
import { ApparitionDirective } from '../../shared/directives/apparition.directive';
import { CascadeDirective } from '../../shared/directives/cascade.directive';
import { InclinaisonDirective } from '../../shared/directives/inclinaison.directive';
import { MagnetiqueDirective } from '../../shared/directives/magnetique.directive';

interface Message {
  nom: string;
  telephone: string;
  email: string;
  sujet: string;
  texte: string;
}

/**
 * Le message est enregistré par le back-end (il arrive dans l'administration et par e-mail).
 * WhatsApp reste proposé à côté : c'est le canal que l'agence utilise déjà au quotidien.
 */
@Component({
  selector: 'app-contact',
  imports: [
    FormsModule,
    EnTetePageComponent,
    IconeComponent,
    ApparitionDirective,
    CascadeDirective,
    InclinaisonDirective,
    MagnetiqueDirective,
  ],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent {
  readonly contenu = inject(ContenuService);
  readonly sujets = [`Hadj ${this.contenu.hadj.annee}`, 'Oumra', 'Billetterie', 'Visa', 'Autre demande'];
  readonly message: Message = { nom: '', telephone: '', email: '', sujet: this.sujets[0], texte: '' };
  /** Message d'erreur affiché sous le formulaire (vide : pas d'erreur). */
  readonly erreur = signal('');
  readonly envoiEnCours = signal(false);
  /** Référence renvoyée par le serveur après l'envoi. */
  readonly reference = signal('');
  /** Champ piège invisible : seul un robot le remplit. */
  piege = '';
  private readonly demandes = inject(DemandeService);

  readonly carte = inject(DomSanitizer).bypassSecurityTrustResourceUrl(
    'https://maps.google.com/maps?q=' +
      encodeURIComponent('Riviera 3, Cocody, Abidjan, Côte d’Ivoire') +
      '&z=15&output=embed',
  );

  private composer(): string | null {
    const m = this.message;
    if (!m.nom.trim() || !m.texte.trim()) {
      this.erreur.set('Indiquez au moins votre nom et votre message.');
      return null;
    }
    this.erreur.set('');
    return [
      `Bonjour Hidjra Voyages,`,
      ``,
      m.texte.trim(),
      ``,
      `— ${m.nom.trim()}`,
      m.telephone.trim() ? `Tél. : ${m.telephone.trim()}` : '',
      m.email.trim() ? `E-mail : ${m.email.trim()}` : '',
      `Sujet : ${m.sujet}`,
    ]
      .filter((l, i, t) => l !== '' || t[i - 1] !== '')
      .join('\n');
  }

  async envoyer(): Promise<void> {
    const texte = this.composer();
    if (!texte || this.envoiEnCours()) return;
    const m = this.message;
    if (!m.telephone.trim() && !m.email.trim()) {
      this.erreur.set('Laissez un téléphone ou un e-mail pour que l’on puisse vous répondre.');
      return;
    }
    this.envoiEnCours.set(true);
    try {
      const recu = await this.demandes.envoyer({
        type: 'CONTACT',
        nom: m.nom.trim(),
        telephone: m.telephone.trim() || undefined,
        email: m.email.trim() || undefined,
        sections: [
          {
            titre: 'Message',
            champs: [
              { libelle: 'Sujet', valeur: m.sujet },
              { libelle: 'Message', valeur: m.texte.trim() },
            ],
          },
        ],
        resume: texte,
        siteWeb: this.piege,
      });
      this.reference.set(recu.reference);
      Object.assign(this.message, { nom: '', telephone: '', email: '', texte: '' });
    } catch (e) {
      this.erreur.set(`${DemandeService.messageErreur(e)} Vous pouvez l’envoyer sur WhatsApp ou par e-mail.`);
    } finally {
      this.envoiEnCours.set(false);
    }
  }

  nouveauMessage(): void {
    this.reference.set('');
  }

  envoyerWhatsapp(): void {
    const texte = this.composer();
    if (texte) window.open(this.contenu.lienWhatsapp(texte), '_blank', 'noopener');
  }

  envoyerEmail(): void {
    const texte = this.composer();
    if (!texte) return;
    const sujet = encodeURIComponent(`${this.message.sujet} — demande de ${this.message.nom.trim()}`);
    window.location.href = `mailto:${this.contenu.agence.email}?subject=${sujet}&body=${encodeURIComponent(texte)}`;
  }
}
