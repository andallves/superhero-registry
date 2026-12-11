import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgOptimizedImage } from '@angular/common';
import { parseHeroId } from '../../../utils/hero-filter';

@Component({
  selector: 'app-filter',
  standalone: true,
  imports: [FormsModule, NgOptimizedImage],
  templateUrl: './filter.component.html',
  styleUrl: './filter.component.scss',
})
export class FilterComponent {
  term = '';
  showClearButton = false;

  /** Número digitado: busca o herói por ID na API */
  @Output() searchById = new EventEmitter<number>();
  /** Texto digitado: filtra a lista pelo nome */
  @Output() searchByName = new EventEmitter<string>();
  @Output() clearFilter = new EventEmitter<void>();

  onSearch(): void {
    const term = this.term.trim();
    if (!term) {
      this.onClear();
      return;
    }
    const id = parseHeroId(term);
    if (id !== null) {
      this.searchById.emit(id);
    } else {
      this.searchByName.emit(term);
    }
    this.showClearButton = true;
  }

  onClear(): void {
    const hadFilter = this.showClearButton;
    this.term = '';
    this.showClearButton = false;
    if (hadFilter) this.clearFilter.emit();
  }
}
