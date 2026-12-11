import { Component, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { NavbarComponent } from './core/template/layout/navbar/navbar.component';
import { FilterComponent } from './core/template/layout/filter/filter.component';
import { HeroCardComponent } from './shared/components/hero-card/hero-card.component';
import { ResultComponent } from './shared/components/result/result.component';
import { HeroModalComponent } from './shared/components/hero-modal/hero-modal.component';
import { LoadingComponent } from './shared/components/loading/loading.component';
import { HeroService } from './core/services/hero.service';
import { SuperpowerService } from './core/services/superpower.service';
import { NotificationService } from './core/services/notification.service';
import { Superhero, Superpoder } from './core/types/hero';
import { filterHeroesByName } from './core/utils/hero-filter';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [NavbarComponent, FilterComponent, HeroCardComponent, ResultComponent, HeroModalComponent, LoadingComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  showModal = false;
  /** Carregando a lista de heróis */
  isLoading = false;
  /** Salvando ou excluindo (bloqueia o formulário, mas mantém a lista na tela) */
  isSaving = false;
  loadError: string | null = null;
  editingHero: Superhero | null = null;
  heroes: Superhero[] = [];
  allPowers: Superpoder[] = [];
  nameFilter = '';
  /** A lista atual veio de uma busca por ID (e não da listagem completa) */
  private showingIdResult = false;

  constructor(
    private readonly heroService: HeroService,
    private readonly superpowerService: SuperpowerService,
    private readonly notification: NotificationService,
  ) {}

  ngOnInit(): void {
    this.getAllPowers();
    this.getAllHeroes();
  }

  /** Lista exibida: todos os heróis carregados, filtrados pelo nome digitado */
  get visibleHeroes(): Superhero[] {
    return filterHeroesByName(this.heroes, this.nameFilter);
  }

  get resultTitle(): string {
    return this.nameFilter ? `Resultados para "${this.nameFilter}"` : 'Todos os SuperHeróis';
  }

  getAllHeroes(): void {
    this.showingIdResult = false;
    this.isLoading = true;
    this.loadError = null;
    this.heroService
      .getAllHeroes()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (data) => (this.heroes = data.resultado ?? []),
        error: () => {
          this.heroes = [];
          this.loadError = 'Não foi possível carregar os heróis. Verifique se a API está rodando e tente novamente.';
        },
      });
  }

  getAllPowers(): void {
    this.superpowerService.getAllSuperpowers().subscribe({
      next: (data) => (this.allPowers = data.resultado ?? []),
      error: () => (this.allPowers = []),
    });
  }

  addButtonClick(): void {
    this.editingHero = null;
    this.showModal = true;
  }

  editButtonClick(hero: Superhero): void {
    this.editingHero = hero;
    this.showModal = true;
  }

  async handleSave(hero: Superhero): Promise<void> {
    const confirmed = await this.notification.confirm(
      'Criar herói?',
      `Deseja cadastrar ${hero.nomeHeroi}?`,
      'Sim, criar',
    );
    if (!confirmed) return;

    this.isSaving = true;
    this.heroService
      .saveHero(hero)
      .pipe(finalize(() => (this.isSaving = false)))
      .subscribe({
        next: () => {
          this.notification.success('Criado!', 'Herói criado com sucesso!');
          this.showModal = false;
          this.getAllHeroes();
        },
        error: (error: HttpErrorResponse) => this.notification.error(this.describeError(error, 'criar o herói')),
      });
  }

  async handleUpdate(hero: Superhero): Promise<void> {
    const confirmed = await this.notification.confirm(
      'Salvar alterações?',
      `Deseja salvar as alterações em ${hero.nomeHeroi}?`,
      'Sim, salvar',
    );
    if (!confirmed) return;

    this.isSaving = true;
    this.heroService
      .updateHero(hero.id, hero)
      .pipe(finalize(() => (this.isSaving = false)))
      .subscribe({
        next: () => {
          this.notification.success('Atualizado!', 'Herói atualizado com sucesso!');
          this.showModal = false;
          this.getAllHeroes();
        },
        error: (error: HttpErrorResponse) => this.notification.error(this.describeError(error, 'atualizar o herói')),
      });
  }

  async handleDelete(hero: Superhero): Promise<void> {
    const confirmed = await this.notification.confirm(
      'Excluir herói?',
      `Tem certeza que deseja excluir ${hero.nomeHeroi}? Esta ação não poderá ser desfeita.`,
      'Sim, excluir',
    );
    if (!confirmed) return;

    this.isSaving = true;
    this.heroService
      .deleteHero(hero.id)
      .pipe(finalize(() => (this.isSaving = false)))
      .subscribe({
        next: () => {
          this.notification.success('Excluído!', 'Herói excluído com sucesso.');
          this.heroes = this.heroes.filter((item) => item.id !== hero.id);
        },
        error: (error: HttpErrorResponse) => this.notification.error(this.describeError(error, 'excluir o herói')),
      });
  }

  handleSearchById(id: number): void {
    this.nameFilter = '';
    this.showingIdResult = true;
    this.isLoading = true;
    this.loadError = null;
    this.heroService
      .getById(id)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (hero) => (this.heroes = hero ? [hero] : []),
        error: (error: HttpErrorResponse) => {
          this.heroes = [];
          if (error.status !== 404) {
            this.notification.error(this.describeError(error, 'buscar o herói'));
          }
        },
      });
  }

  handleSearchByName(term: string): void {
    // a busca por ID substitui a lista; ao voltar a buscar por nome, recarrega todos
    if (this.showingIdResult) this.getAllHeroes();
    this.nameFilter = term;
  }

  handleClearFilter(): void {
    this.nameFilter = '';
    this.getAllHeroes();
  }

  handleCloseModal(): void {
    this.showModal = false;
    this.editingHero = null;
  }

  /** Mensagem amigável a partir do erro da API */
  private describeError(error: HttpErrorResponse, action: string): string {
    if (error?.status === 0) return `Não foi possível ${action}: a API não respondeu.`;
    const apiErrors: unknown = error?.error?.erros ?? error?.error?.errors;
    if (Array.isArray(apiErrors) && apiErrors.length) return apiErrors.join(' ');
    return `Ocorreu um erro ao ${action}. Tente novamente.`;
  }
}
