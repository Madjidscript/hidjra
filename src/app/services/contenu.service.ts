import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, timeout } from 'rxjs';
import { environment } from '../../environments/environment';
import { Article, Edition, Etape, Formule, Prestation, ServiceVoyage } from '../models/contenu.model';
import { FormuleApi, GalerieApi, SiteApi } from '../models/api.model';

const CLE_CACHE = 'hidjra-site';

/**
 * Tout le contenu du site.
 *
 * Les valeurs écrites ici sont celles de départ (reprises de hidjravoyages.com). Au chargement,
 * charger() les remplace par celles réglées dans l'administration (back-end, GET /ws/public/site) :
 * coordonnées, dates du Hadj, RIB, formules, actualités, galeries... Si le serveur ne répond pas,
 * le site s'affiche avec la dernière version reçue (gardée dans le navigateur), sinon avec celles-ci.
 */
@Injectable({ providedIn: 'root' })
export class ContenuService {
  private readonly http = inject(HttpClient);

  readonly siteActuel = 'https://hidjravoyages.com';

  readonly agence = {
    nom: 'Hidjra Voyages',
    nomComplet: 'Agence Hidjra Voyages Hadj et Oumra',
    whatsapp: '2250787412899',
    telephones: ['+225 27 22 59 00 00', '+225 07 08 62 30 02', '+225 07 87 41 28 99'],
    email: 'infos@hidjravoyages.com',
    horaires: [
      { jours: 'Lundi – Vendredi', heures: '08h00 – 17h30' },
      { jours: 'Samedi', heures: '09h00 – 12h30' },
    ],
    adresse: 'Riviera 3, immeuble G.T, en face de Cap Nord',
    ville: 'Cocody, Abidjan · Côte d’Ivoire',
    reseaux: [
      { nom: 'Facebook', lien: 'https://www.facebook.com/HidjraVoyage' },
      { nom: 'Instagram', lien: 'https://www.instagram.com/reel/C772w6YPt-1/' },
      { nom: 'TikTok', lien: 'https://www.tiktok.com/@agence_hidjra_voyages' },
      { nom: 'YouTube', lien: 'https://www.youtube.com/@agencehidjravoyages2392' },
    ],
  };

  readonly liens = {
    // Formulaires intégrés au site (pages/inscription)
    preinscriptionHadj: '/preinscription-hadj-2027',
    inscriptionOumra: '/inscription-oumra',
    suiviInscription: 'https://www.sygephidjra.ci/index.php?home=pel',
    reservationBilletterie: '/reservation-billetterie',
    whatsapp: 'https://wa.me/2250787412899',
  };

  /** Dates du Hadj 2027 annoncées par l'agence (« probables »). */
  readonly hadj = {
    annee: 2027,
    depart: new Date('2027-05-01T08:00:00'),
    departLibelle: '01 mai 2027',
    retour: new Date('2027-05-25T08:00:00'),
    retourLibelle: '25 mai 2027',
  };

  /** Formulaires ouverts ou fermés (réglables dans l'administration). */
  readonly ouvertures = { hadj: true, oumra: true, billet: true };

  /** Compte séquestre où les pèlerins versent leurs avances. */
  readonly sequestre = {
    banque: 'Coris Bank International',
    titulaire: 'Agence Hidjra Voyages',
    rib: '01015-004959524402-61',
  };

  readonly oumra = {
    ramadan: 'Dernière édition : départ le 06 mars, retour le 19 mars 2026. Prochaines dates auprès d’un conseiller.',
    decembre: 'Pendant les fêtes de fin d’année, une Oumra accompagnée par nos encadreurs.',
  };

  formulesHadj: Formule[] = [
    {
      nom: 'Standard',
      accroche: 'L’essentiel du pèlerinage, encadré de bout en bout.',
      image: 'images/kaaba-1.png',
      chambres: [4, 3, 2],
      lien: '/hadj',
    },
    {
      nom: 'Confort',
      accroche: 'Un hébergement plus proche et un rythme plus serein.',
      image: 'images/kaaba-2.png',
      chambres: [4, 3, 2],
      lien: '/hadj',
    },
    {
      nom: 'VIP',
      accroche: 'Le meilleur de nos prestations, pour vous consacrer à l’essentiel.',
      image: 'images/kaaba-3.png',
      chambres: [4, 3, 2],
      vedette: true,
      lien: '/hadj',
    },
  ];

  formulesOumra: Formule[] = [
    {
      nom: 'Standard',
      accroche: 'Petit déjeuner inclus, assistance de proximité.',
      image: 'images/oumra.png',
      chambres: [4, 3, 2],
      lien: '/oumra',
    },
    {
      nom: 'Confort',
      accroche: 'Buffet ouvert et hôtels au plus près des lieux saints.',
      image: 'images/kaaba-1.png',
      chambres: [4, 3, 2],
      lien: '/oumra',
    },
    {
      nom: 'VIP',
      accroche: 'Une Oumra du Ramadan dans les meilleures conditions.',
      image: 'images/kaaba-2.png',
      chambres: [4, 3, 2],
      vedette: true,
      lien: '/oumra',
    },
  ];

  readonly parcoursHadj: Etape[] = [
    { numero: '01', titre: 'Préinscription', texte: 'Réservez votre place pour le Hadj 2027 en ligne ou auprès d’un conseiller.' },
    { numero: '02', titre: 'Votre dossier', texte: 'Passeport valide un an, 6 photos, certificat de résidence et carnet de vaccination.' },
    { numero: '03', titre: 'Bilan médical', texte: 'Vaccins obligatoires et CMAH obtenu après le bilan médical.' },
    { numero: '04', titre: 'Formation', texte: 'Les pèlerins sont formés aux rites avant le départ par nos encadreurs.' },
    { numero: '05', titre: 'Départ', texte: 'Envol d’Abidjan vers les lieux saints, départ probable le 01 mai 2027.' },
    { numero: '06', titre: 'Retour', texte: 'Retour au pays, le cœur apaisé, retour probable le 25 mai 2027.' },
  ];

  readonly prestationsHadj: Prestation[] = [
    { icone: 'avion', libelle: 'Billet d’avion' },
    { icone: 'visa', libelle: 'Visa' },
    { icone: 'hotel', libelle: 'Hébergement' },
    { icone: 'repas', libelle: 'Restauration' },
    { icone: 'bus', libelle: 'Transport interurbain' },
    { icone: 'chapelet', libelle: 'Encadrement religieux' },
    { icone: 'sante', libelle: 'Encadrement médico-social' },
    { icone: 'minaret', libelle: 'Visites avec des guides' },
  ];

  readonly prestationsOumra: Prestation[] = [
    { icone: 'avion', libelle: 'Billet d’avion' },
    { icone: 'visa', libelle: 'Visa' },
    { icone: 'hotel', libelle: 'Hébergement' },
    { icone: 'repas', libelle: 'Restauration' },
    { icone: 'chapelet', libelle: 'Encadrement religieux' },
    { icone: 'guide', libelle: 'Assistance de proximité' },
  ];

  vaccinsHadj = ['Fièvre jaune', 'Méningite ACYW135', 'Grippe', 'Pneumo 23'];
  vaccinsOumra = ['Fièvre jaune', 'Méningite ACYW135', 'Grippe'];

  documentsHadj = [
    '01 passeport à jour, valide au moins un an',
    '06 photos d’identité du même tirage',
    'Certificat de résidence',
    '01 carnet jaune de vaccination à jour',
    '01 CMAH obtenu après le bilan médical',
  ];

  documentsOumra = [
    '01 passeport à jour, valide au moins un an',
    '01 photo d’identité',
    '01 carnet jaune de vaccination à jour',
  ];

  editionsHadj: Edition[] = [
    { titre: 'Hadj 2025', lieu: 'La Mecque · Médine', image: 'images/hadj-2025.jpg', lien: `${this.siteActuel}/galeries/hadj-2025/` },
    { titre: 'Hadj 2024', lieu: 'La Mecque · Médine', image: 'images/hadj-2024.jpg', lien: `${this.siteActuel}/galeries/hadj-2024/` },
    { titre: 'Hadj 2023', lieu: 'La Mecque · Médine', image: 'images/hadj-2023.jpg', lien: `${this.siteActuel}/galeries/hadj-2023/` },
    { titre: 'Hadj 2022', lieu: 'La Mecque · Médine', image: 'images/hadj-2022.jpg', lien: `${this.siteActuel}/galeries/hadj-2022/` },
    { titre: 'Hadj 2019', lieu: 'La Mecque · Médine', image: 'images/hadj-2019.jpg', lien: `${this.siteActuel}/galeries/hadj-2019/` },
  ];

  editionsOumra: Edition[] = [
    { titre: 'Oumra Ramadan 2025', lieu: 'La Mecque', image: 'images/oumra-2025.jpg', lien: `${this.siteActuel}/galeries/oumra-ramadan-2025/` },
    { titre: 'Oumra Ramadan 2024', lieu: 'La Mecque', image: 'images/oumra-2024.jpg', lien: `${this.siteActuel}/galeries/oumra-ramadan-2024/` },
    { titre: 'Oumra Ramadan 2023', lieu: 'La Mecque', image: 'images/oumra-2023.jpg', lien: `${this.siteActuel}/galeries/oumra-ramadan-2023/` },
    { titre: 'Oumra Ramadan 2022', lieu: 'La Mecque', image: 'images/oumra-2022.jpg', lien: `${this.siteActuel}/galeries/oumra-ramadan-2022/` },
  ];

  articles: Article[] = [
    {
      titre: 'Clôture de la formation des pèlerins – Édition du 02/05/2026',
      jour: '08',
      mois: 'Mai',
      image: 'images/blog-formation.jpg',
      lien: `${this.siteActuel}/blog_/cloture-de-la-formation-des-pelerins-edition-du-02-05-2026/`,
    },
    {
      titre: 'Cérémonie de gratitude : Hidjra Voyages aux côtés de ses pèlerins de la diaspora',
      jour: '08',
      mois: 'Mai',
      image: 'images/blog-gratitude.jpg',
      lien: `${this.siteActuel}/blog_/ceremonie-de-gratitude-hidjra-voyages-aux-cotes-de-ses-pelerins-de-la-diaspora/`,
    },
    {
      titre: 'Organisation du Hadj 2026 : séance de travail entre Saudi Qaid et les opérateurs privés ivoiriens',
      jour: '08',
      mois: 'Mai',
      image: 'images/blog-saudi-qaid.jpg',
      lien: `${this.siteActuel}/blog_/organisation-du-hadj-2026-seance-de-travail-entre-saudi-qaid-et-les-operateurs-prives-ivoirien/`,
    },
  ];

  readonly servicesBilletterie: ServiceVoyage[] = [
    {
      titre: 'Billets d’avion toutes destinations',
      texte: 'Des tarifs compétitifs vers toutes les destinations, des conseils personnalisés et une prise en charge rapide de vos réservations.',
      image: 'images/billet-avion.jpg',
    },
    {
      titre: 'Hôtels & hébergements',
      texte: 'Nous réservons pour vous l’hébergement qui convient à votre séjour, à votre budget et à votre façon de voyager.',
      image: 'images/hotel.jpg',
    },
    {
      titre: 'Conseil & accompagnement',
      texte: 'Professionnel, personnel ou spirituel : nous vous accompagnons dans tous vos projets de déplacement.',
      image: 'images/conseil.jpg',
    },
    {
      titre: 'Assistance visa',
      texte: 'Constitution du dossier, démarches et suivi : nous facilitons l’obtention de votre visa.',
      image: 'images/visa.jpg',
    },
  ];

  // ------------------------------------------------------------------ réglages du back-end

  /**
   * Lit les réglages du back-end. Appelée une fois au démarrage (app.config.ts), avant le
   * premier affichage ; elle n'échoue jamais et n'attend pas plus de 2,5 secondes.
   */
  async charger(): Promise<void> {
    const cache = this.lireCache();
    if (cache) this.appliquer(cache);
    try {
      const site = await firstValueFrom(
        this.http.get<SiteApi>(`${environment.apiUrl}/ws/public/site`).pipe(timeout(2500)),
      );
      this.appliquer(site);
      try {
        localStorage.setItem(CLE_CACHE, JSON.stringify(site));
      } catch {
        /* stockage indisponible : tant pis pour le cache */
      }
    } catch {
      /* serveur injoignable : on garde le cache ou les valeurs de départ */
    }
  }

  private lireCache(): SiteApi | null {
    try {
      const brut = localStorage.getItem(CLE_CACHE);
      return brut ? (JSON.parse(brut) as SiteApi) : null;
    } catch {
      return null;
    }
  }

  private appliquer(site: SiteApi): void {
    const p = site.parametres ?? {};
    const texte = (cle: string, defaut: string) => (p[cle]?.trim() ? p[cle].trim() : defaut);
    const liste = (cle: string, defaut: string[]) =>
      p[cle] === undefined ? defaut : p[cle].split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const actif = (cle: string, defaut: boolean) => (p[cle] === undefined ? defaut : p[cle] === 'true');

    // Agence
    const a = this.agence;
    a.nom = texte('agence.nom', a.nom);
    a.nomComplet = texte('agence.nom_complet', a.nomComplet);
    a.whatsapp = texte('agence.whatsapp', a.whatsapp).replace(/\D/g, '');
    a.telephones = liste('agence.telephones', a.telephones);
    a.email = texte('agence.email', a.email);
    a.adresse = texte('agence.adresse', a.adresse);
    a.ville = texte('agence.ville', a.ville);
    a.horaires = liste('agence.horaires', a.horaires.map((h) => `${h.jours} | ${h.heures}`)).map((l) => {
      const [jours, heures = ''] = l.split('|').map((x) => x.trim());
      return { jours, heures };
    });
    const reseaux: [string, string][] = [
      ['Facebook', 'reseaux.facebook'],
      ['Instagram', 'reseaux.instagram'],
      ['TikTok', 'reseaux.tiktok'],
      ['YouTube', 'reseaux.youtube'],
    ];
    if (reseaux.some(([, cle]) => p[cle] !== undefined)) {
      a.reseaux = reseaux.filter(([, cle]) => p[cle]?.trim()).map(([nom, cle]) => ({ nom, lien: p[cle].trim() }));
    }

    // Liens
    this.liens.whatsapp = `https://wa.me/${a.whatsapp}`;
    this.liens.suiviInscription = texte('liens.suivi_inscription', this.liens.suiviInscription);

    // Hadj
    const h = this.hadj;
    h.annee = Number(texte('hadj.annee', String(h.annee))) || h.annee;
    h.depart = this.lireDate(p['hadj.depart']) ?? h.depart;
    h.retour = this.lireDate(p['hadj.retour']) ?? h.retour;
    h.departLibelle = this.dateLongue(h.depart);
    h.retourLibelle = this.dateLongue(h.retour);
    this.parcoursHadj[0].texte = `Réservez votre place pour le Hadj ${h.annee} en ligne ou auprès d’un conseiller.`;
    this.parcoursHadj[4].texte = `Envol d’Abidjan vers les lieux saints, départ probable le ${h.departLibelle}.`;
    this.parcoursHadj[5].texte = `Retour au pays, le cœur apaisé, retour probable le ${h.retourLibelle}.`;
    this.documentsHadj = liste('hadj.documents', this.documentsHadj);
    this.vaccinsHadj = liste('hadj.vaccins', this.vaccinsHadj);

    // Oumra
    this.oumra.ramadan = texte('oumra.ramadan', this.oumra.ramadan);
    this.oumra.decembre = texte('oumra.decembre', this.oumra.decembre);
    this.documentsOumra = liste('oumra.documents', this.documentsOumra);
    this.vaccinsOumra = liste('oumra.vaccins', this.vaccinsOumra);

    // Ouvertures des formulaires
    this.ouvertures.hadj = actif('hadj.inscriptions_ouvertes', true);
    this.ouvertures.oumra = actif('oumra.inscriptions_ouvertes', true);
    this.ouvertures.billet = actif('billetterie.reservations_ouvertes', true);

    // Compte séquestre
    this.sequestre.banque = texte('sequestre.banque', this.sequestre.banque);
    this.sequestre.titulaire = texte('sequestre.titulaire', this.sequestre.titulaire);
    this.sequestre.rib = texte('sequestre.rib', this.sequestre.rib);

    // Formules, actualités, galeries : remplacées seulement si le serveur en a renvoyé.
    const formules = site.formules ?? [];
    if (formules.length) {
      this.formulesHadj = formules.filter((f) => f.type === 'HADJ').map((f) => this.versFormule(f, '/hadj'));
      this.formulesOumra = formules.filter((f) => f.type === 'OUMRA').map((f) => this.versFormule(f, '/oumra'));
    }
    if (site.articles?.length) {
      this.articles = site.articles.map((x) => {
        const d = this.lireDate(x.datePublication) ?? new Date();
        const mois = d.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '');
        return {
          titre: x.titre,
          jour: String(d.getDate()).padStart(2, '0'),
          mois: mois.charAt(0).toUpperCase() + mois.slice(1),
          image: x.image ?? '',
          lien: x.lien ?? '#',
        };
      });
    }
    if (site.galeries?.length) {
      const edition = (g: GalerieApi): Edition => ({
        titre: g.titre,
        lieu: g.lieu ?? '',
        image: g.image ?? '',
        lien: g.lien ?? '#',
      });
      this.editionsHadj = site.galeries.filter((g) => g.type === 'HADJ').map(edition);
      this.editionsOumra = site.galeries.filter((g) => g.type === 'OUMRA').map(edition);
    }
  }

  private versFormule(f: FormuleApi, lien: string): Formule {
    return {
      nom: f.nom,
      accroche: f.accroche ?? '',
      image: f.image ?? 'images/kaaba-1.png',
      chambres: (f.chambres ?? '')
        .split(',')
        .map(Number)
        .filter((n) => n > 0),
      vedette: f.vedette,
      prix: f.prix,
      lien,
    };
  }

  /** « 2027-05-01 » → date locale à 8 h (évite le décalage d'un jour lié au fuseau). */
  private lireDate(iso?: string): Date | null {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    const d = new Date(`${iso}T08:00:00`);
    return isNaN(d.getTime()) ? null : d;
  }

  private dateLongue(d: Date): string {
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  }

  /** Lien WhatsApp avec un message prérempli. */
  lienWhatsapp(message: string): string {
    return `${this.liens.whatsapp}?text=${encodeURIComponent(message)}`;
  }
}
