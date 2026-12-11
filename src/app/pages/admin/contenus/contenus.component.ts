import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, input, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { gsap } from 'gsap';
import { AdminService, Contenu, GenreContenu, messageErreur } from '../../../services/admin.service';
import { ContenuService } from '../../../services/contenu.service';
import { IconeComponent } from '../../../shared/composants/icone/icone.component';

type GenreChamp = 'texte' | 'zone' | 'nombre' | 'prix' | 'date' | 'offre' | 'image' | 'interrupteur' | 'lien';

interface ChampContenu {
  cle: string;
  libelle: string;
  genre: GenreChamp;
  aide?: string;
  requis?: boolean;
  large?: boolean;
}

interface Definition {
  titre: string;
  texte: string;
  singulier: string;
  icone: string;
  nouveau: () => Record<string, unknown>;
  champs: ChampContenu[];
}

const ORDRE: ChampContenu = { cle: 'ordre', libelle: 'Ordre d’affichage', genre: 'nombre', aide: '1 = en premier.' };
const ACTIF: ChampContenu = { cle: 'actif', libelle: 'Affiché sur le site', genre: 'interrupteur' };

const DEFINITIONS: Record<GenreContenu, Definition> = {
  formules: {
    titre: 'Formules',
    texte: 'Les formules Hadj et Oumra présentées sur l’accueil et les pages Hadj / Oumra.',
    singulier: 'formule',
    icone: 'kaaba',
    nouveau: () => ({ type: 'HADJ', nom: '', accroche: '', image: '', chambres: '4,3,2', prix: null, vedette: false, ordre: 1, actif: true }),
    champs: [
      { cle: 'type', libelle: 'Pèlerinage', genre: 'offre', requis: true },
      { cle: 'nom', libelle: 'Nom de la formule', genre: 'texte', requis: true, aide: 'Ex. Standard, Confort, VIP.' },
      { cle: 'accroche', libelle: 'Accroche', genre: 'zone', large: true, aide: 'Une phrase qui résume la formule.' },
      { cle: 'image', libelle: 'Image', genre: 'image', large: true },
      { cle: 'chambres', libelle: 'Chambres proposées', genre: 'texte', aide: 'Nombre de lits, séparés par des virgules : 4,3,2' },
      { cle: 'prix', libelle: 'Prix « à partir de » (FCFA)', genre: 'prix', aide: 'Laisser vide pour ne pas afficher de prix.' },
      { cle: 'vedette', libelle: 'Mise en avant (carte sombre)', genre: 'interrupteur' },
      ORDRE,
      ACTIF,
    ],
  },
  articles: {
    titre: 'Actualités',
    texte: 'Les articles affichés en bas de l’accueil, avec un lien vers l’article complet.',
    singulier: 'actualité',
    icone: 'journal',
    nouveau: () => ({ titre: '', datePublication: new Date().toISOString().slice(0, 10), image: '', lien: '', ordre: 1, actif: true }),
    champs: [
      { cle: 'titre', libelle: 'Titre', genre: 'zone', requis: true, large: true },
      { cle: 'datePublication', libelle: 'Date de publication', genre: 'date', requis: true },
      { cle: 'lien', libelle: 'Lien vers l’article', genre: 'lien', aide: 'Facebook, blog… commence par https://' },
      { cle: 'image', libelle: 'Image', genre: 'image', large: true },
      ORDRE,
      ACTIF,
    ],
  },
  galeries: {
    titre: 'Galeries',
    texte: 'Les éditions passées (« Nos précédents voyages »), chacune avec le lien vers ses photos.',
    singulier: 'galerie',
    icone: 'image',
    nouveau: () => ({ type: 'HADJ', titre: '', lieu: 'La Mecque · Médine', image: '', lien: '', ordre: 1, actif: true }),
    champs: [
      { cle: 'type', libelle: 'Pèlerinage', genre: 'offre', requis: true },
      { cle: 'titre', libelle: 'Titre', genre: 'texte', requis: true, aide: 'Ex. Hadj 2026, Oumra Ramadan 2026.' },
      { cle: 'lieu', libelle: 'Lieu', genre: 'texte' },
      { cle: 'lien', libelle: 'Lien vers les photos', genre: 'lien' },
      { cle: 'image', libelle: 'Image de couverture', genre: 'image', large: true },
      ORDRE,
      ACTIF,
    ],
  },
};

/** Formules, actualités et galeries : liste, ajout, modification, suppression. */
@Component({
  selector: 'app-contenus',
  imports: [DatePipe, DecimalPipe, FormsModule, IconeComponent],
  templateUrl: './contenus.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContenusComponent {
  /** Fourni par la route (data: { genre: 'formules' }). */
  readonly genre = input<GenreContenu>('formules');

  private readonly admin = inject(AdminService);
  private readonly contenu = inject(ContenuService);
  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;

  readonly def = computed(() => DEFINITIONS[this.genre()]);
  readonly elements = signal<Record<string, any>[] | null>(null);
  readonly erreur = signal('');
  readonly succes = signal('');
  readonly filtre = signal<'' | 'HADJ' | 'OUMRA'>('');

  /** Élément en cours d'édition dans le tiroir (copie). */
  readonly edition = signal<Record<string, any> | null>(null);
  readonly erreurEdition = signal('');
  readonly enregistrement = signal(false);
  readonly envoiImage = signal(false);

  readonly avecType = computed(() => this.def().champs.some((c) => c.genre === 'offre'));
  readonly visibles = computed(() => {
    const f = this.filtre();
    return (this.elements() ?? []).filter((x) => !f || x['type'] === f);
  });

  constructor() {
    effect(() => {
      this.genre();
      this.filtre.set('');
      this.charger();
    });
  }

  ouvrir(element?: Record<string, any>): void {
    this.erreurEdition.set('');
    this.edition.set(element ? { ...element } : this.def().nouveau());
    requestAnimationFrame(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gsap.from(this.el.querySelector('.a-tiroir'), { xPercent: 100, duration: 0.5, ease: 'power3.out' });
      gsap.from(this.el.querySelector('.a-tiroir-voile'), { autoAlpha: 0, duration: 0.3 });
    });
  }

  fermer(): void {
    this.edition.set(null);
  }

  maj(cle: string, valeur: unknown): void {
    this.edition.update((e) => (e ? { ...e, [cle]: valeur } : e));
  }

  async choisirImage(evenement: Event): Promise<void> {
    const fichier = (evenement.target as HTMLInputElement).files?.[0];
    if (!fichier) return;
    this.envoiImage.set(true);
    this.erreurEdition.set('');
    try {
      this.maj('image', await this.admin.envoyerImage(fichier));
    } catch (e) {
      this.erreurEdition.set(messageErreur(e));
    } finally {
      this.envoiImage.set(false);
      (evenement.target as HTMLInputElement).value = '';
    }
  }

  async enregistrer(): Promise<void> {
    const e = this.edition();
    if (!e) return;
    const manquant = this.def().champs.find((c) => c.requis && !String(e[c.cle] ?? '').trim());
    if (manquant) {
      this.erreurEdition.set(`« ${manquant.libelle} » est obligatoire.`);
      return;
    }
    this.enregistrement.set(true);
    try {
      const propre = { ...e, ordre: Number(e['ordre']) || 0, prix: e['prix'] === '' || e['prix'] == null ? null : Number(e['prix']) };
      if (!('prix' in e)) delete (propre as Record<string, unknown>)['prix'];
      await this.admin.enregistrerContenu(this.genre(), propre as unknown as Contenu);
      this.succes.set(e['id'] ? 'Modifications enregistrées.' : `Nouvelle ${this.def().singulier} ajoutée.`);
      this.edition.set(null);
      await this.charger();
      this.rafraichirSite();
    } catch (err) {
      this.erreurEdition.set(messageErreur(err));
    } finally {
      this.enregistrement.set(false);
    }
  }

  async supprimer(element: Record<string, any>): Promise<void> {
    const nom = element['nom'] ?? element['titre'];
    if (!confirm(`Supprimer « ${nom} » ? Pour la retirer du site sans la perdre, décochez plutôt « Affiché sur le site ».`)) return;
    try {
      await this.admin.supprimerContenu(this.genre(), element['id']);
      this.succes.set('Supprimé.');
      await this.charger();
      this.rafraichirSite();
    } catch (e) {
      this.erreur.set(messageErreur(e));
    }
  }

  async basculer(element: Record<string, any>): Promise<void> {
    try {
      await this.admin.enregistrerContenu(this.genre(), { ...element, actif: !element['actif'] } as unknown as Contenu);
      await this.charger();
      this.rafraichirSite();
    } catch (e) {
      this.erreur.set(messageErreur(e));
    }
  }

  private rafraichirSite(): void {
    localStorage.removeItem('hidjra-site');
    this.contenu.charger();
  }

  private async charger(): Promise<void> {
    try {
      this.erreur.set('');
      this.elements.set(await this.admin.contenus<Contenu>(this.genre()) as unknown as Record<string, any>[]);
    } catch (e) {
      this.erreur.set(messageErreur(e));
    }
  }
}
