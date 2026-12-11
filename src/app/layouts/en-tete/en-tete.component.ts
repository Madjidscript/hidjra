import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { ContenuService } from '../../services/contenu.service';
import { AnimationService, ScrollTrigger, gsap } from '../../services/animation.service';
import { IconeComponent } from '../../shared/composants/icone/icone.component';
import { MagnetiqueDirective } from '../../shared/directives/magnetique.directive';

interface Lien {
  libelle: string;
  route: string;
}

/**
 * En-tête fixe : transparent sur le héros, il prend un fond de nuit dès qu'on défile,
 * se cache quand on descend et revient dès qu'on remonte.
 * Sur mobile, le menu s'ouvre en cercle depuis le bouton et ses liens montent en cascade.
 */
@Component({
  selector: 'app-en-tete',
  imports: [RouterLink, RouterLinkActive, IconeComponent, MagnetiqueDirective],
  templateUrl: './en-tete.component.html',
  styleUrl: './en-tete.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EnTeteComponent implements OnDestroy {
  readonly contenu = inject(ContenuService);
  private readonly animation = inject(AnimationService);
  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;

  readonly liens: Lien[] = [
    { libelle: 'Accueil', route: '/' },
    { libelle: 'Hadj', route: '/hadj' },
    { libelle: 'Oumra', route: '/oumra' },
    { libelle: 'Billetterie', route: '/billetterie' },
    { libelle: 'À propos', route: '/a-propos' },
    { libelle: 'Contact', route: '/contact' },
  ];

  readonly menuOuvert = signal(false);
  readonly compact = signal(false);
  readonly cache = signal(false);
  private declencheur?: ScrollTrigger;
  private tlMenu?: gsap.core.Timeline;

  constructor() {
    inject(Router)
      .events.pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe(() => {
        this.cache.set(false);
        if (this.menuOuvert()) this.basculerMenu(false);
      });

    afterNextRender(() => {
      this.animation.horsZone(() => {
        this.declencheur = ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (st) => {
            const y = st.scroll();
            const compact = y > 60;
            const cache = y > 400 && st.direction === 1 && !this.menuOuvert();
            if (compact !== this.compact()) this.compact.set(compact);
            if (cache !== this.cache()) this.cache.set(cache);
          },
        });

        if (!this.animation.sobre) {
          const elements = this.el.querySelectorAll('.marque, .nav a, .actions > *');
          gsap.set(elements, { autoAlpha: 0, y: -20 });
          this.animation.attendreIntro().then(() =>
            gsap.to(elements, { autoAlpha: 1, y: 0, duration: 1, ease: 'hidjra', stagger: 0.06, delay: 0.5 }),
          );
        }
      });
    });
  }

  basculerMenu(ouvrir = !this.menuOuvert()): void {
    this.menuOuvert.set(ouvrir);
    this.animation.bloquerDefilement(ouvrir);
    const voile = this.el.querySelector('.menu-mobile') as HTMLElement;
    if (this.animation.sobre) {
      voile.style.clipPath = ouvrir ? 'none' : '';
      return;
    }

    this.tlMenu?.kill();
    if (ouvrir) {
      this.tlMenu = gsap
        .timeline()
        .fromTo(voile, { clipPath: 'circle(0% at calc(100% - 44px) 42px)' }, {
          clipPath: 'circle(150% at calc(100% - 44px) 42px)',
          duration: 0.9,
          ease: 'rideau',
        })
        .fromTo(
          voile.querySelectorAll('.menu-lien'),
          { yPercent: 110 },
          { yPercent: 0, duration: 0.9, ease: 'hidjra', stagger: 0.06 },
          0.25,
        )
        .fromTo(voile.querySelectorAll('.menu-pied > *'), { autoAlpha: 0 }, { autoAlpha: 1, stagger: 0.08 }, 0.5);
    } else {
      this.tlMenu = gsap.timeline().to(voile, {
        clipPath: 'circle(0% at calc(100% - 44px) 42px)',
        duration: 0.7,
        ease: 'rideau',
      });
    }
  }

  ngOnDestroy(): void {
    this.declencheur?.kill();
    this.tlMenu?.kill();
  }
}
