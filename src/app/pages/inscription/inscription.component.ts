import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  ElementRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ContenuService } from '../../services/contenu.service';
import { DemandeService } from '../../services/demande.service';
import { AnimationService, gsap } from '../../services/animation.service';
import { SectionEnvoyee, TypeDemande } from '../../models/api.model';
import { EnTetePageComponent } from '../../shared/composants/en-tete-page/en-tete-page.component';
import { IconeComponent } from '../../shared/composants/icone/icone.component';
import { MagnetiqueDirective } from '../../shared/directives/magnetique.directive';
import { Champ, DefinitionFormulaire, FORMULAIRES } from './formulaires';

type Valeur = string | string[];

/**
 * Formulaires de préinscription Hadj, d'inscription Oumra et de réservation de billet.
 * Une seule page, pilotée par la donnée de route `type` (voir formulaires.ts).
 *
 * À la fin, la demande est enregistrée par le back-end (référence renvoyée, e-mail à l'agence).
 * Si le serveur ne répond pas, le visiteur peut l'envoyer par WhatsApp ou e-mail, déjà rédigée.
 * Le brouillon est gardé dans le navigateur pour ne rien perdre si on quitte la page.
 */
@Component({
  selector: 'app-inscription',
  imports: [FormsModule, RouterLink, EnTetePageComponent, IconeComponent, MagnetiqueDirective],
  templateUrl: './inscription.component.html',
  styleUrl: './inscription.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InscriptionComponent {
  /** Fourni par la route (data: { type: 'hadj' }). */
  readonly type = input<DefinitionFormulaire['cle']>('hadj');

  readonly contenu = inject(ContenuService);
  private readonly demandes = inject(DemandeService);
  private readonly animation = inject(AnimationService);
  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;

  /** La définition du formulaire, complétée par les réglages (année du Hadj, documents à fournir). */
  readonly def = computed<DefinitionFormulaire>(() => {
    const brut = FORMULAIRES[this.type()] ?? FORMULAIRES.hadj;
    const annee = String(this.contenu.hadj.annee);
    const avecAnnee = (t: string) => t.replaceAll('{annee}', annee);
    const documents =
      brut.cle === 'hadj' ? this.contenu.documentsHadj : brut.cle === 'oumra' ? this.contenu.documentsOumra : [];
    return {
      ...brut,
      surtitre: avecAnnee(brut.surtitre),
      objet: avecAnnee(brut.objet),
      aPreparer: documents.length ? documents : brut.aPreparer,
    };
  });
  /** Formulaire fermé dans l'administration (préinscriptions closes...). */
  readonly ferme = computed(() => !this.contenu.ouvertures[this.def().cle]);
  /** Étapes de saisie + l'étape « Vérification ». */
  readonly nombreEtapes = computed(() => this.def().etapes.length + 1);
  readonly etape = signal(0);
  readonly envoye = signal(false);
  readonly erreurs = signal<Record<string, string>>({});
  readonly avance = computed(() => this.etape() / (this.nombreEtapes() - 1));
  readonly enVerification = computed(() => this.etape() === this.def().etapes.length);
  /** Envoi au serveur : en cours, ou échoué (on propose alors WhatsApp / e-mail). */
  readonly envoiEnCours = signal(false);
  readonly erreurEnvoi = signal('');
  /** Référence renvoyée par le serveur (ex. HJ26-00012) ; vide si envoyé par WhatsApp / e-mail. */
  readonly reference = signal('');

  /** Valeurs saisies (objet simple, lié aux champs par ngModel). */
  valeurs: Record<string, Valeur> = {};
  /** Champ piège invisible : seul un robot le remplit. */
  piege = '';
  private enTransition = false;
  private brouillonCharge = '';

  constructor() {
    // Entrée jouée au chargement (jamais liée au défilement) : un formulaire ne doit
    // jamais rester caché parce qu'un déclencheur n'a pas vu passer la page.
    afterNextRender(() => {
      if (this.animation.sobre) return;
      this.animation.horsZone(() => {
        gsap.from(this.el.querySelector('.carte-formulaire'), {
          y: 70,
          rotationX: 10,
          transformPerspective: 1400,
          transformOrigin: '50% 0%',
          duration: 1.3,
          delay: 0.5,
          ease: 'hidjra',
          clearProps: 'transform',
        });
        gsap.from(this.el.querySelectorAll('.cote > *'), {
          y: 40,
          opacity: 0,
          duration: 1,
          delay: 0.7,
          stagger: 0.1,
          ease: 'hidjra',
          clearProps: 'opacity,transform',
        });
      });
    });
  }

  private get cleBrouillon(): string {
    return `hidjra-formulaire-${this.def().cle}`;
  }

  // ------------------------------------------------------------------ affichage

  champsVisibles(index: number): Champ[] {
    this.chargerBrouillon();
    return this.def().etapes[index].champs.filter((c) => this.estVisible(c));
  }

  estVisible(c: Champ): boolean {
    if (!c.si) return true;
    const v = this.valeurs[c.si.cle];
    return Array.isArray(v) ? v.includes(c.si.valeur) : v === c.si.valeur;
  }

  coche(cle: string, option: string): boolean {
    const v = this.valeurs[cle];
    return Array.isArray(v) && v.includes(option);
  }

  basculer(cle: string, option: string): void {
    const v = Array.isArray(this.valeurs[cle]) ? [...(this.valeurs[cle] as string[])] : [];
    const i = v.indexOf(option);
    if (i >= 0) v.splice(i, 1);
    else v.push(option);
    this.valeurs[cle] = v;
    this.effacerErreur(cle);
    this.sauver();
  }

  choisir(cle: string, option: string): void {
    this.valeurs[cle] = option;
    this.effacerErreur(cle);
    this.sauver();
  }

  modifie(cle: string): void {
    this.effacerErreur(cle);
    this.sauver();
  }

  /** Valeur lisible pour le récapitulatif et le message. */
  lisible(c: Champ): string {
    const v = this.valeurs[c.cle];
    if (Array.isArray(v)) return v.length ? v.join(', ') : 'Aucun';
    if (!v) return '—';
    if (c.type === 'date') {
      const [a, m, j] = v.split('-');
      return `${j}/${m}/${a}`;
    }
    return v.trim();
  }

  // ------------------------------------------------------------------ navigation

  suivant(): void {
    if (this.enTransition) return;
    if (!this.valider(this.etape())) {
      this.secouer();
      return;
    }
    this.aller(this.etape() + 1);
  }

  precedent(): void {
    if (this.etape() > 0) this.aller(this.etape() - 1);
  }

  /** Depuis le récapitulatif : revenir à une étape pour la corriger. */
  aller(index: number): void {
    if (this.enTransition || index === this.etape()) return;
    const sens = index > this.etape() ? 1 : -1;
    const panneau = this.el.querySelector('.panneau');
    if (this.animation.sobre || !panneau) {
      this.etape.set(index);
      this.remonter();
      return;
    }
    this.enTransition = true;
    gsap.to(panneau, {
      autoAlpha: 0,
      x: -50 * sens,
      rotationY: 8 * sens,
      transformPerspective: 1200,
      duration: 0.35,
      ease: 'power2.in',
      onComplete: () => {
        this.etape.set(index);
        this.remonter();
        // Laisser Angular afficher la nouvelle étape avant de l'animer
        requestAnimationFrame(() => {
          const nouveau = this.el.querySelector('.panneau');
          gsap.fromTo(
            nouveau,
            { autoAlpha: 0, x: 60 * sens, rotationY: -8 * sens, transformPerspective: 1200 },
            { autoAlpha: 1, x: 0, rotationY: 0, duration: 0.7, ease: 'hidjra', onComplete: () => (this.enTransition = false) },
          );
          gsap.from(nouveau!.querySelectorAll('.champ, .groupe-choix, .recap-bloc'), {
            autoAlpha: 0,
            y: 24,
            duration: 0.6,
            ease: 'hidjra',
            stagger: 0.05,
            delay: 0.1,
          });
        });
      },
    });
  }

  /**
   * La hauteur du formulaire change d'une étape à l'autre : on recalcule la page
   * (sinon on peut se retrouver face au pied de page) et on ramène la carte à l'écran.
   */
  private remonter(): void {
    requestAnimationFrame(() => {
      this.animation.rafraichir();
      const carte = this.el.querySelector('.carte-formulaire') as HTMLElement | null;
      if (!carte) return;
      const haut = carte.getBoundingClientRect().top;
      if (haut < 80 || haut > window.innerHeight * 0.5) this.animation.defilerVers(carte);
    });
  }

  // ------------------------------------------------------------------ validation

  private valider(index: number): boolean {
    const etape = this.def().etapes[index];
    if (!etape) return true; // étape de vérification
    const erreurs: Record<string, string> = {};
    for (const c of etape.champs) {
      if (!this.estVisible(c)) continue;
      const v = this.valeurs[c.cle];
      const texte = typeof v === 'string' ? v.trim() : '';
      if (c.requis && (Array.isArray(v) ? !v.length : !texte)) {
        erreurs[c.cle] = c.type === 'choix' ? 'Faites un choix.' : 'Ce champ est obligatoire.';
        continue;
      }
      if (!texte) continue;
      if (c.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texte)) {
        erreurs[c.cle] = 'Adresse e-mail invalide.';
      }
      if (c.type === 'tel' && texte.replace(/\D/g, '').length < 8) {
        erreurs[c.cle] = 'Numéro trop court.';
      }
      if (c.apres && typeof this.valeurs[c.apres] === 'string' && this.valeurs[c.apres] && texte < (this.valeurs[c.apres] as string)) {
        const reference = etape.champs.find((x) => x.cle === c.apres)?.libelle.toLowerCase() ?? 'la date précédente';
        erreurs[c.cle] = `Doit être après la ${reference}.`;
      }
    }
    this.erreurs.set(erreurs);
    return Object.keys(erreurs).length === 0;
  }

  private effacerErreur(cle: string): void {
    if (!this.erreurs()[cle]) return;
    const { [cle]: _, ...reste } = this.erreurs();
    this.erreurs.set(reste);
  }

  /** Les champs en erreur tremblent, et la page amène le premier sous les yeux. */
  private secouer(): void {
    requestAnimationFrame(() => {
      const fautifs = this.el.querySelectorAll<HTMLElement>('.en-erreur');
      if (!this.animation.sobre) {
        gsap.fromTo(fautifs, { x: 0 }, { x: 0, duration: 0.5, ease: 'none', keyframes: { x: [0, -10, 9, -6, 4, 0] } });
      }
      fautifs[0]?.querySelector<HTMLElement>('input, textarea, button')?.focus({ preventScroll: true });
    });
  }

  // ------------------------------------------------------------------ envoi

  private composer(): string {
    const d = this.def();
    const lignes = [`Bonjour Hidjra Voyages,`, ``, `Voici ma demande : ${d.objet}.`];
    for (const e of d.etapes) {
      lignes.push('', `*${e.titre}*`);
      for (const c of e.champs) {
        if (this.estVisible(c)) lignes.push(`• ${c.libelle} : ${this.lisible(c)}`);
      }
    }
    lignes.push('', 'Merci de me recontacter.');
    return lignes.join('\n');
  }

  /** Les étapes remplies, telles que l'agence les lira dans l'administration. */
  private sections(): SectionEnvoyee[] {
    return this.def().etapes.map((e) => ({
      titre: e.titre,
      champs: e.champs.filter((c) => this.estVisible(c)).map((c) => ({ libelle: c.libelle, valeur: this.lisible(c) })),
    }));
  }

  /** Envoi normal : la demande est enregistrée par le serveur, qui prévient l'agence. */
  async envoyer(): Promise<void> {
    if (this.envoiEnCours()) return;
    this.envoiEnCours.set(true);
    this.erreurEnvoi.set('');
    const types: Record<DefinitionFormulaire['cle'], TypeDemande> = { hadj: 'HADJ', oumra: 'OUMRA', billet: 'BILLET' };
    const texte = (cle: string) => (typeof this.valeurs[cle] === 'string' ? (this.valeurs[cle] as string).trim() : '');
    try {
      const recu = await this.demandes.envoyer({
        type: types[this.def().cle],
        nom: this.nomDemandeur(),
        telephone: texte('telephone') || undefined,
        email: texte('email') || undefined,
        sections: this.sections(),
        resume: this.composer(),
        siteWeb: this.piege,
      });
      this.reference.set(recu.reference);
      this.terminer();
    } catch (e) {
      this.erreurEnvoi.set(DemandeService.messageErreur(e));
    } finally {
      this.envoiEnCours.set(false);
    }
  }

  /** Après l'enregistrement, ou si le serveur est injoignable : le même message, dans WhatsApp. */
  envoyerWhatsapp(): void {
    const ref = this.reference();
    const texte = ref ? `${this.composer()}\n\nRéférence de ma demande : ${ref}` : this.composer();
    window.open(this.contenu.lienWhatsapp(texte), '_blank', 'noopener');
    if (!this.envoye()) this.terminer();
  }

  envoyerEmail(): void {
    const objet = encodeURIComponent(`${this.def().objet} — ${this.nomDemandeur()}`);
    window.location.href = `mailto:${this.contenu.agence.email}?subject=${objet}&body=${encodeURIComponent(this.composer())}`;
    this.terminer();
  }

  nomDemandeur(): string {
    const v = this.valeurs;
    return String(v['nomComplet'] ?? [v['prenoms'], v['nom']].filter(Boolean).join(' ')).trim();
  }

  private terminer(): void {
    this.envoye.set(true);
    localStorage.removeItem(this.cleBrouillon);
    this.remonter();
    if (this.animation.sobre) return;
    requestAnimationFrame(() => {
      const fin = this.el.querySelector('.envoye');
      if (!fin) return;
      gsap
        .timeline()
        .from(fin, { autoAlpha: 0, scale: 0.94, duration: 0.6, ease: 'hidjra' })
        .from(fin.querySelector('.envoye-cercle'), { drawSVG: '0%', duration: 0.9, ease: 'power2.inOut' }, 0.1)
        .from(fin.querySelector('.envoye-coche'), { drawSVG: '0%', duration: 0.5, ease: 'power2.out' }, 0.75)
        .from(fin.querySelectorAll('.envoye-texte > *'), { autoAlpha: 0, y: 20, stagger: 0.08, duration: 0.6, ease: 'hidjra' }, 0.6);
    });
  }

  recommencer(): void {
    this.valeurs = {};
    this.erreurs.set({});
    this.reference.set('');
    this.erreurEnvoi.set('');
    this.envoye.set(false);
    this.etape.set(0);
    this.remonter();
  }

  // ------------------------------------------------------------------ brouillon

  private sauver(): void {
    try {
      localStorage.setItem(this.cleBrouillon, JSON.stringify(this.valeurs));
    } catch {
      /* stockage indisponible (navigation privée) : on continue sans brouillon */
    }
  }

  /** Recharge le brouillon une seule fois par type de formulaire. */
  private chargerBrouillon(): void {
    if (this.brouillonCharge === this.def().cle) return;
    this.brouillonCharge = this.def().cle;
    try {
      this.valeurs = JSON.parse(localStorage.getItem(this.cleBrouillon) ?? '{}');
    } catch {
      this.valeurs = {};
    }
  }
}
