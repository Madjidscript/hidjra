import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  inject,
  input,
} from '@angular/core';
import { AnimationService, gsap } from '../../../services/animation.service';

/**
 * Liste à cocher (documents, vaccins) : à l'apparition, chaque coche se trace
 * puis la ligne glisse en place, l'une après l'autre.
 */
@Component({
  selector: 'app-liste-cochee',
  template: `
    <ul>
      @for (e of elements(); track e) {
        <li>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="11" />
            <path d="m7 12.5 3.2 3.2L17 8.5" />
          </svg>
          <span>{{ e }}</span>
        </li>
      }
    </ul>
  `,
  styles: `
    :host { display: block; }
    ul { display: grid; }
    li { display: flex; align-items: center; gap: 18px; padding: 18px 0;
      border-bottom: 1px solid rgba(127, 140, 155, .25); font-size: 1.05rem; }
    svg { width: 30px; height: 30px; flex: none; fill: none; stroke-linecap: round; stroke-linejoin: round; }
    circle { stroke: rgba(11, 192, 247, .45); stroke-width: 1.2; }
    path { stroke: var(--accent-fonce); stroke-width: 2; }
    :host-context(.section-nuit) path { stroke: var(--accent-clair); }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListeCocheeComponent implements OnDestroy {
  readonly elements = input.required<string[]>();

  private readonly el = inject(ElementRef<HTMLElement>).nativeElement as HTMLElement;
  private readonly animation = inject(AnimationService);
  private ctx?: gsap.Context;

  constructor() {
    afterNextRender(() => {
      if (this.animation.sobre) return;
      this.animation.horsZone(() => {
        this.ctx = gsap.context(() => {
          const tl = gsap.timeline({ scrollTrigger: { trigger: this.el, start: 'top 82%', once: true } });
          this.el.querySelectorAll('li').forEach((li, i) => {
            tl.from(li.querySelector('span'), { autoAlpha: 0, x: -24, duration: 0.7, ease: 'hidjra' }, i * 0.12)
              .fromTo(li.querySelector('circle'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.6, ease: 'power2.inOut' }, i * 0.12)
              .fromTo(li.querySelector('path'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.4, ease: 'power2.out' }, i * 0.12 + 0.4);
          });
        });
      });
    });
  }

  ngOnDestroy(): void {
    this.ctx?.revert();
  }
}
