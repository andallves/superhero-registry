import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-result',
  standalone: true,
  imports: [],
  templateUrl: './result.component.html',
  styleUrl: './result.component.scss',
})
export class ResultComponent {
  @Input({ alias: 'totalSuperHeroes', required: true }) totalSuperHeroes!: number;
  @Input() title = 'Todos os SuperHeróis';

  get subtitle(): string {
    if (this.totalSuperHeroes === 0) return 'Nenhum super-herói encontrado';
    return this.totalSuperHeroes === 1
      ? '1 super-herói encontrado'
      : `${this.totalSuperHeroes} super-heróis encontrados`;
  }
}
