import { DecimalPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Formule } from '../../../models/contenu.model';
import { AnimationService, gsap } from '../../../services/animation.service';
import { CascadeDirective } from '../../directives/cascade.directive';
import { InclinaisonDirective } from '../../directives/inclinaison.directive';
import { IconeComponent } from '../icone/icone.component';

export interface GroupeFormules {
  nom: string;
  formules: Formule[];
}

/**
 * Les cartes de formules (Standard, Confort, VIP). Avec plusieurs groupes (Hadj, Oumra),
 * des onglets permettent de basculer : les cartes sortent, puis les nouvelles entrent en cascade.
 */
@Component({
  selector: 'app-formules',
  imports: [DecimalPipe, RouterLink, IconeComponent, CascadeDirective, InclinaisonDirective],
  templateUrl: './formules.component.html',
  styleUrl: './formules.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormulesComponent {
  readonly groupes = input.required<GroupeFormules[]>();
  readonly avecLien = input(true);

  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);

  readonly actif = signal(0);
  readonly formules = computed(() => this.groupes()[this.actif()]?.formules ?? []);
  private enCours = false;

  places(n: number): number[] {
    return Array.from({ length: n }, (_, i) => i);
  }

  choisir(index: number): void {
    if (index === this.actif() || this.enCours) return;
    if (this.animation.sobre) {
      this.actif.set(index);
      return;
    }
    this.enCours = true;
    const cartes = this.el.querySelectorAll('.carte');
    gsap.to(cartes, {
      autoAlpha: 0,
      y: 40,
      rotationX: -12,
      duration: 0.45,
      ease: 'power2.in',
      stagger: 0.06,
      onComplete: () => {
        this.actif.set(index);
        setTimeout(() => {
          gsap.fromTo(
            this.el.querySelectorAll('.carte'),
            { autoAlpha: 0, y: 60, rotationX: 14 },
            {
              autoAlpha: 1,
              y: 0,
              rotationX: 0,
              duration: 0.9,
              ease: 'hidjra',
              stagger: 0.09,
              onComplete: () => (this.enCours = false),
            },
          );
          // Le changement de données se voit : nom et type se recomposent lettre à lettre
          this.el.querySelectorAll<HTMLElement>('.carte-nom em, .carte-type').forEach((t, i) =>
            gsap.to(t, {
              duration: 0.9,
              delay: 0.15 + i * 0.04,
              scrambleText: { text: t.textContent ?? '', chars: 'HIDJRAVOYAGES', speed: 0.5, revealDelay: 0.2 },
            }),
          );
        });
      },
    });
  }
}
