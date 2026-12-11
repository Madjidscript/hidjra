import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

/**
 * Icônes au trait (24 × 24, contour seul) : DrawSVG peut les dessiner trait par trait.
 *   <app-icone nom="avion" />
 */
const ICONES: Record<string, string> = {
  avion: '<path d="M10.5 13.5 3 11l1.5-1.5 8 .5 4.5-4.5c1-1 2.5-1.2 3.2-.5s.5 2.2-.5 3.2L15.2 12.7l.5 8-1.5 1.5-2.5-7.5-3.2 3.2.3 2.6-1.2 1.2-1.6-3.4-3.4-1.6L3.8 15.5l2.6.3z"/>',
  visa: '<rect x="4" y="2.5" width="16" height="19" rx="2"/><circle cx="12" cy="10" r="3.5"/><path d="M8.5 10h7M12 6.5c-1.2 1-1.6 2.2-1.6 3.5s.4 2.5 1.6 3.5M12 6.5c1.2 1 1.6 2.2 1.6 3.5s-.4 2.5-1.6 3.5M8 17.5h8"/>',
  hotel: '<path d="M3 21V6.5L12 3l9 3.5V21M3 21h18M9 21v-4.5h6V21M7.5 8.5h1M11.5 8.5h1M15.5 8.5h1M7.5 12.5h1M11.5 12.5h1M15.5 12.5h1"/>',
  repas: '<path d="M4 3v7a3 3 0 0 0 3 3v8M7 3v6M10 3v7a3 3 0 0 1-3 3M17 21V3c-2.2 1.2-3.5 3.8-3.5 7.5V14H17"/>',
  bus: '<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M7 18v2.5M17 18v2.5M8 14.5h.01M16 14.5h.01M8 6.5h8"/>',
  livre: '<path d="M12 6.5C10.2 5 7.5 4.5 3.5 4.5v14c4 0 6.7.5 8.5 2 1.8-1.5 4.5-2 8.5-2v-14c-4 0-6.7.5-8.5 2zM12 6.5v14"/>',
  sante: '<path d="M12 21s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.2-8 11-8 11z"/><path d="M12 9.5v5M9.5 12h5"/>',
  guide: '<circle cx="12" cy="10" r="3"/><path d="M12 21.5s-7-6-7-11.5a7 7 0 0 1 14 0c0 5.5-7 11.5-7 11.5z"/>',
  fleche: '<path d="M5 19 19 5M8 5h11v11"/>',
  'fleche-droite': '<path d="M4 12h16M14 6l6 6-6 6"/>',
  telephone: '<path d="M5 3.5h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.6 6.6l1.4-2.3 4.5 1.8V19a2 2 0 0 1-2 2A16.5 16.5 0 0 1 3 5.5a2 2 0 0 1 2-2z"/>',
  email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/>',
  horloge: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  lieu: '<path d="M12 21.5s-7-6-7-11.5a7 7 0 0 1 14 0c0 5.5-7 11.5-7 11.5z"/><circle cx="12" cy="10" r="2.5"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  lit: '<path d="M3 19v-9M21 19v-5a3 3 0 0 0-3-3h-8v6M3 17h18M6.5 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/>',
  medaille: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14 -1.5 7.5 5-2.5 5 2.5-1.5-7.5M12 6l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2L8.8 8.3 11 8z"/>',
  tarif: '<path d="M3 12.5V4a1 1 0 0 1 1-1h8.5L21 11.5 12.5 20z"/><circle cx="8" cy="8" r="1.5"/>',
  ecoute: '<path d="M4 14v-2a8 8 0 0 1 16 0v2M4 14a2 2 0 0 1 2-2h1v7H6a2 2 0 0 1-2-2zM20 14a2 2 0 0 0-2-2h-1v7h1a2 2 0 0 0 2-2zM17 19c0 1.5-2 2.5-5 2.5"/>',
  bouclier: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  calendrier: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  seringue: '<path d="m18 2 4 4M20 4l-9.5 9.5M14.5 5.5l4 4M8.5 11.5l4 4M17 7l-9.5 9.5H4.5v-3L14 4M2 22l2.5-2.5"/>',
  document: '<path d="M14 3H6.5a1.5 1.5 0 0 0-1.5 1.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3v5h5M8.5 13h7M8.5 16.5h5"/>',
  // Icônes propres au pèlerinage
  kaaba: '<path d="M4 8.5 12 5l8 3.5v10L12 22l-8-3.5z"/><path d="M4 8.5 12 12l8-3.5M12 12v10M4 11.5l8 3.5 8-3.5M14.5 16.5v4"/>',
  chapelet: '<circle cx="12" cy="4" r="1.3"/><circle cx="7.6" cy="5.8" r="1.3"/><circle cx="16.4" cy="5.8" r="1.3"/><circle cx="5.4" cy="10" r="1.3"/><circle cx="18.6" cy="10" r="1.3"/><circle cx="7" cy="14.3" r="1.3"/><circle cx="17" cy="14.3" r="1.3"/><path d="M8.8 16.6 12 18l3.2-1.4M12 18v3.5M10.5 21.5h3"/>',
  minaret: '<path d="M12 2.5v2M10 7.5a2 2 0 0 1 4 0M9.5 7.5h5V11h-5zM8.5 11h7l-1 2h-5zM9.5 13v8.5h5V13M7 21.5h10M12 16.5v2"/>',
  croissant: '<path d="M15.5 3.5a8.5 8.5 0 1 0 5 13.6A7 7 0 1 1 15.5 3.5z"/>',
  menu: '<path d="M4 8h16M4 16h10"/>',
  fermer: '<path d="M6 6l12 12M18 6 6 18"/>',
  // Administration
  tableau: '<rect x="3.5" y="3.5" width="7" height="8" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="5" rx="1.5"/><rect x="13.5" y="11.5" width="7" height="9" rx="1.5"/><rect x="3.5" y="14.5" width="7" height="6" rx="1.5"/>',
  reglages: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  image: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="m3.5 17.5 5-5 4 4 3-3 5 5"/>',
  journal: '<path d="M5 4.5h11a1.5 1.5 0 0 1 1.5 1.5v13.5a1.5 1.5 0 0 0 3 0V9h-3M5 4.5A1.5 1.5 0 0 0 3.5 6v13a1.5 1.5 0 0 0 1.5 1.5h15M7 8.5h7M7 12h7M7 15.5h4"/>',
  utilisateurs: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5.2a3.5 3.5 0 0 1 0 6.6M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
  sortie: '<path d="M14 4.5h4a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-4M10 16.5 5.5 12 10 7.5M5.5 12H15"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  crayon: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  poubelle: '<path d="M4 7h16M10 11v6M14 11v6M5.5 7l1 13h11l1-13M9 7V4.5h6V7"/>',
  telecharger: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M4.5 19.5h15"/>',
  recherche: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  oeil: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  whatsapp: '<path d="M3.5 20.5l1.2-4.3A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 8.5c0 3.5 2.5 6.5 6.5 6.5l1-1.5-2-1-1 1c-1.3-.5-2.4-1.6-3-3l1-1-1-2z"/>',
  facebook: '<path d="M14 21v-7.5h2.6l.4-3H14V8.6c0-.9.3-1.5 1.6-1.5H17V4.4A20 20 0 0 0 14.8 4.3C12.6 4.3 11 5.6 11 8.1v2.4H8.5v3H11V21"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.2 6.8h.01"/>',
  tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.4 2.6 2.2 4.4 5 4.7"/>',
  youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9 5 3-5 3z"/>',
};

@Component({
  selector: 'app-icone',
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" [attr.stroke-width]="epaisseur()"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" [innerHTML]="trace()"></svg>`,
  styles: `
    :host { display: inline-flex; width: 1em; height: 1em; flex: none; }
    svg { width: 100%; height: 100%; overflow: visible; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconeComponent {
  readonly nom = input.required<string>();
  readonly epaisseur = input(1.5);
  private readonly assainisseur = inject(DomSanitizer);

  readonly trace = computed<SafeHtml>(() =>
    this.assainisseur.bypassSecurityTrustHtml(ICONES[this.nom()] ?? ''),
  );
}
