import {Component, EventEmitter, Input, Output} from '@angular/core';
import {DecimalPipe, NgOptimizedImage, registerLocaleData} from '@angular/common';
import localePt from '@angular/common/locales/pt';

// formato brasileiro para altura e peso (1,90 m; 95 kg)
registerLocaleData(localePt, 'pt-BR');
import {Superhero, Superpoder} from '../../../core/types/hero';
import {SuperpoderNomePipe} from '../../../core/pipes/superpoder-nome.pipe';

@Component({
  selector: 'app-hero-card',
  standalone: true,
  imports: [
    NgOptimizedImage,
    DecimalPipe,
    SuperpoderNomePipe,
  ],
  templateUrl: './hero-card.component.html',
  styleUrl: './hero-card.component.scss'
})
export class HeroCardComponent {
  @Input({ alias: 'hero', required: true }) hero!: Superhero;
  @Input() allPowers: Superpoder[] = [];
  @Output('deleteHeroClicked') deleteHeroClicked = new EventEmitter<number>();
  @Output('editHeroClicked') editHeroClicked = new EventEmitter<number>();

  handleClickEdit(id: number) {
    this.editHeroClicked.emit(id);
  }

  handleClickDelete(id: number) {
    this.deleteHeroClicked.emit(id);
  }
}
