import { Component, EventEmitter, HostListener, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Superhero, Superpoder } from '../../../core/types/hero';
import { LoadingComponent } from '../loading/loading.component';
import { normalizeText } from '../../../core/utils/hero-filter';

@Component({
  selector: 'app-hero-modal',
  standalone: true,
  imports: [ReactiveFormsModule, LoadingComponent],
  templateUrl: './hero-modal.component.html',
  styleUrl: './hero-modal.component.scss',
})
export class HeroModalComponent implements OnInit, OnChanges {
  @Input() showModal = false;
  @Input() heroData: Superhero | null = null;
  /** Controlado pelo componente pai enquanto a API responde */
  @Input() isLoading = false;
  @Input() allPowers: Superpoder[] = [];
  @Output() closeModal = new EventEmitter<void>();
  @Output() saveHero = new EventEmitter<Superhero>();
  @Output() updateHero = new EventEmitter<Superhero>();

  powerInput = new FormControl('', { nonNullable: true });
  filteredPowers: Superpoder[] = [];
  selectedPowers: Superpoder[] = [];
  showSuggestions = false;

  readonly heroForm: FormGroup;

  constructor(private readonly fb: FormBuilder) {
    this.heroForm = this.fb.group({
      nome: ['', [Validators.required, Validators.maxLength(120)]],
      nomeHeroi: ['', [Validators.required, Validators.maxLength(120)]],
      altura: [null as number | null, [Validators.required, Validators.min(0.1), Validators.max(10)]],
      peso: [null as number | null, [Validators.required, Validators.min(1), Validators.max(1000)]],
    });
  }

  ngOnInit(): void {
    this.powerInput.valueChanges.subscribe((value) => this.updateSuggestions(value));
  }

  ngOnChanges(changes: SimpleChanges): void {
    // reabrir o modal sempre parte do herói atual (ou de um formulário vazio)
    if ((changes['heroData'] || changes['showModal']) && this.showModal) {
      this.fillForm();
    }
    if (changes['allPowers'] && this.heroData) {
      this.selectedPowers = this.powersOf(this.heroData);
    }
  }

  get isEditing(): boolean {
    return !!this.heroData;
  }

  get powersInvalid(): boolean {
    return this.heroForm.touched && this.selectedPowers.length === 0;
  }

  /** Mensagem de erro de um campo, só depois que a pessoa mexeu nele */
  errorFor(field: 'nome' | 'nomeHeroi' | 'altura' | 'peso'): string | null {
    const control = this.heroForm.get(field);
    if (!control || !control.invalid || !control.touched) return null;
    if (control.hasError('required')) return 'Campo obrigatório.';
    if (control.hasError('min')) return `Informe um valor maior ou igual a ${control.errors?.['min'].min}.`;
    if (control.hasError('max')) return `Informe um valor até ${control.errors?.['max'].max}.`;
    if (control.hasError('maxlength')) return 'Texto muito longo.';
    return 'Valor inválido.';
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.showModal && !this.isLoading) this.handleCloseModal();
  }

  handleCloseModal(): void {
    this.closeModal.emit();
  }

  onSubmit(): void {
    this.heroForm.markAllAsTouched();
    if (this.heroForm.invalid || this.selectedPowers.length === 0 || this.isLoading) return;

    const value = this.heroForm.getRawValue();
    // números de verdade: a API recebe float e recusa texto
    const hero: Superhero = {
      id: this.heroData?.id ?? 0,
      nome: value.nome.trim(),
      nomeHeroi: value.nomeHeroi.trim(),
      altura: Number(value.altura),
      peso: Number(value.peso),
      heroisSuperPoderes: this.selectedPowers.map((power) => ({ superPoderId: power.id })),
    };

    if (this.heroData) {
      this.updateHero.emit(hero);
    } else {
      const { id: _ignored, ...newHero } = hero;
      this.saveHero.emit(newHero as Superhero);
    }
  }

  onFocusInput(): void {
    this.updateSuggestions(this.powerInput.value);
  }

  onBlurInput(): void {
    // espera o clique numa sugestão antes de fechar a lista
    setTimeout(() => (this.showSuggestions = false), 150);
  }

  addPowerFromInput(event: KeyboardEvent): void {
    const value = this.powerInput.value.trim();
    if ((event.key === 'Enter' || event.key === ',') && value) {
      event.preventDefault();
      const query = normalizeText(value);
      const match =
        this.allPowers.find((p) => normalizeText(p.nome) === query) ?? (this.filteredPowers.length === 1 ? this.filteredPowers[0] : undefined);
      if (match) this.selectFromDropdown(match);
    }
  }

  addPower(power: Superpoder): void {
    if (!this.selectedPowers.some((p) => p.id === power.id)) {
      this.selectedPowers = [...this.selectedPowers, power];
    }
  }

  removePower(power: Superpoder): void {
    this.selectedPowers = this.selectedPowers.filter((p) => p.id !== power.id);
  }

  selectFromDropdown(power: Superpoder): void {
    this.addPower(power);
    this.powerInput.setValue('');
    this.showSuggestions = false;
  }

  private updateSuggestions(value: string): void {
    const query = normalizeText(value ?? '');
    this.filteredPowers = this.allPowers.filter(
      (p) => !this.selectedPowers.some((sp) => sp.id === p.id) && (!query || normalizeText(p.nome).includes(query)),
    );
    this.showSuggestions = true;
  }

  private fillForm(): void {
    this.heroForm.reset();
    this.powerInput.setValue('', { emitEvent: false });
    this.showSuggestions = false;
    if (this.heroData) {
      this.heroForm.patchValue({
        nome: this.heroData.nome,
        nomeHeroi: this.heroData.nomeHeroi,
        altura: this.heroData.altura,
        peso: this.heroData.peso,
      });
      this.selectedPowers = this.powersOf(this.heroData);
    } else {
      this.selectedPowers = [];
    }
  }

  private powersOf(hero: Superhero): Superpoder[] {
    const ids = new Set((hero.heroisSuperPoderes ?? []).map((hsp) => hsp.superPoderId));
    return this.allPowers.filter((power) => ids.has(power.id));
  }
}
