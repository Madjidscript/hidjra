import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { gsap } from 'gsap';
import { Parametre } from '../../../models/api.model';
import { AdminService, messageErreur } from '../../../services/admin.service';
import { ContenuService } from '../../../services/contenu.service';
import { IconeComponent } from '../../../shared/composants/icone/icone.component';

interface Groupe {
  cle: string;
  titre: string;
  texte: string;
  icone: string;
}

/** Ordre et présentation des groupes de réglages. */
const GROUPES: Groupe[] = [
  { cle: 'agence', titre: 'L’agence', texte: 'Coordonnées affichées dans l’en-tête, le pied de page, le contact et les formulaires.', icone: 'lieu' },
  { cle: 'hadj', titre: 'Hadj', texte: 'Année, dates du compte à rebours, ouverture des préinscriptions et documents à fournir.', icone: 'kaaba' },
  { cle: 'oumra', titre: 'Oumra', texte: 'Textes des saisons, ouverture des inscriptions et documents à fournir.', icone: 'croissant' },
  { cle: 'billetterie', titre: 'Billetterie', texte: 'Ouverture du formulaire de réservation de billets.', icone: 'avion' },
  { cle: 'sequestre', titre: 'Compte séquestre', texte: 'Le compte où les pèlerins versent leurs avances (page Hadj). Vérifiez chaque chiffre.', icone: 'bouclier' },
  { cle: 'reseaux', titre: 'Réseaux sociaux', texte: 'Laissez un lien vide pour masquer l’icône.', icone: 'instagram' },
  { cle: 'liens', titre: 'Liens', texte: 'Adresses externes utilisées par le site.', icone: 'fleche' },
  { cle: 'notifications', titre: 'Notifications', texte: 'Qui est prévenu par e-mail à chaque nouvelle demande. Jamais affiché sur le site.', icone: 'email' },
];

/**
 * Tous les réglages du site, groupés. Les valeurs modifiées sont envoyées ensemble ;
 * le serveur contrôle chacune (date, e-mail, lien...) et refuse tout si une seule est fausse.
 */
@Component({
  selector: 'app-parametres',
  imports: [FormsModule, IconeComponent],
  templateUrl: './parametres.component.html',
  styles: `
    .pa-barre { position: sticky; bottom: 16px; z-index: 10; display: flex; align-items: center; justify-content: space-between;
      gap: 12px; margin-top: 18px; padding: 12px 14px 12px 20px; border-radius: 16px; background: var(--nuit); color: #fff;
      box-shadow: 0 20px 50px -20px rgba(4, 26, 54, 0.7); }
    .pa-barre .a-bouton:not(.a-bouton-principal) { background: transparent; border-color: rgba(255,255,255,.25); color: #fff; }
    .pa-modifie input, .pa-modifie textarea { border-color: var(--accent) !important; background: #f3fcff !important; }
    .pa-sommaire { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 18px; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ParametresComponent {
  private readonly admin = inject(AdminService);
  private readonly contenu = inject(ContenuService);
  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;

  readonly parametres = signal<Parametre[]>([]);
  readonly erreur = signal('');
  readonly succes = signal('');
  readonly enregistrement = signal(false);
  /** Valeurs en cours de saisie, par clé. */
  readonly saisies = signal<Record<string, string>>({});

  readonly groupes = computed(() => {
    const tous = this.parametres();
    return GROUPES.map((g) => ({ ...g, parametres: tous.filter((p) => p.groupe === g.cle) })).filter((g) => g.parametres.length);
  });

  readonly modifications = computed(() => {
    const s = this.saisies();
    return this.parametres().filter((p) => (s[p.cle] ?? '') !== (p.valeur ?? ''));
  });

  constructor() {
    this.charger();
  }

  valeur(p: Parametre): string {
    return this.saisies()[p.cle] ?? '';
  }

  changer(p: Parametre, v: string | boolean): void {
    this.succes.set('');
    this.saisies.update((s) => ({ ...s, [p.cle]: typeof v === 'boolean' ? String(v) : v }));
  }

  estModifie(p: Parametre): boolean {
    return (this.saisies()[p.cle] ?? '') !== (p.valeur ?? '');
  }

  lignes(p: Parametre): number {
    return Math.max(3, (this.valeur(p).match(/\n/g)?.length ?? 0) + 2);
  }

  annuler(): void {
    this.remplir(this.parametres());
    this.erreur.set('');
  }

  aller(cle: string): void {
    this.el.querySelector(`#groupe-${cle}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async enregistrer(): Promise<void> {
    const envoi: Record<string, string> = {};
    for (const p of this.modifications()) envoi[p.cle] = this.saisies()[p.cle] ?? '';
    if (!Object.keys(envoi).length) return;
    this.enregistrement.set(true);
    this.erreur.set('');
    try {
      const nouveaux = await this.admin.enregistrerParametres(envoi);
      this.parametres.set(nouveaux);
      this.remplir(nouveaux);
      this.succes.set(`${Object.keys(envoi).length} réglage(s) enregistré(s). Le site les affiche dès le prochain chargement.`);
      // L'aperçu « Voir le site » de cet onglet profite tout de suite des nouvelles valeurs.
      localStorage.removeItem('hidjra-site');
      this.contenu.charger();
    } catch (e) {
      this.erreur.set(messageErreur(e));
    } finally {
      this.enregistrement.set(false);
    }
  }

  private remplir(liste: Parametre[]): void {
    const s: Record<string, string> = {};
    for (const p of liste) s[p.cle] = p.valeur ?? '';
    this.saisies.set(s);
  }

  private async charger(): Promise<void> {
    try {
      const liste = await this.admin.parametresSite();
      this.parametres.set(liste);
      this.remplir(liste);
      requestAnimationFrame(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        gsap.from(this.el.querySelectorAll('.a-carte'), { y: 24, autoAlpha: 0, duration: 0.6, stagger: 0.05, ease: 'power3.out' });
      });
    } catch (e) {
      this.erreur.set(messageErreur(e));
    }
  }
}
