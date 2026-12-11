import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SimpleChange } from '@angular/core';
import { HeroModalComponent } from './hero-modal.component';
import { Superhero, Superpoder } from '../../../core/types/hero';

describe('HeroModalComponent', () => {
  let fixture: ComponentFixture<HeroModalComponent>;
  let component: HeroModalComponent;
  const powers: Superpoder[] = [
    { id: 1, nome: 'Voo', descricao: '' },
    { id: 2, nome: 'Super força', descricao: '' },
  ];
  const superman: Superhero = {
    id: 5, nome: 'Clark Kent', nomeHeroi: 'Superman', altura: 1.9, peso: 95,
    heroisSuperPoderes: [{ superPoderId: 2 }],
  };

  /** Abre o modal como o pai faz: mudando as entradas */
  function open(hero: Superhero | null): void {
    component.heroData = hero;
    component.showModal = true;
    component.ngOnChanges({
      heroData: new SimpleChange(undefined, hero, false),
      showModal: new SimpleChange(false, true, false),
    });
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HeroModalComponent] }).compileComponents();
    fixture = TestBed.createComponent(HeroModalComponent);
    component = fixture.componentInstance;
    component.allPowers = powers;
    fixture.detectChanges();
  });

  it('não envia o formulário incompleto e mostra os erros', () => {
    open(null);
    const save = spyOn(component.saveHero, 'emit');
    component.onSubmit();
    fixture.detectChanges();
    expect(save).not.toHaveBeenCalled();
    expect(component.errorFor('nome')).toBe('Campo obrigatório.');
    expect(component.powersInvalid).toBeTrue();
  });

  it('cria o herói com números e ids de poder, sem mandar id', () => {
    open(null);
    const save = spyOn(component.saveHero, 'emit');
    component.heroForm.setValue({ nome: ' Diana Prince ', nomeHeroi: 'Mulher-Maravilha', altura: '1.8', peso: '75' });
    component.selectFromDropdown(powers[0]);
    component.onSubmit();

    const sent = save.calls.mostRecent().args[0] as unknown as Record<string, unknown>;
    expect(sent).toEqual({
      nome: 'Diana Prince',
      nomeHeroi: 'Mulher-Maravilha',
      altura: 1.8,
      peso: 75,
      heroisSuperPoderes: [{ superPoderId: 1 }],
    });
    expect('id' in sent).toBeFalse();
  });

  it('preenche o formulário ao editar e envia o id', () => {
    open(superman);
    expect(component.heroForm.value.nomeHeroi).toBe('Superman');
    expect(component.selectedPowers.map((p) => p.nome)).toEqual(['Super força']);

    const update = spyOn(component.updateHero, 'emit');
    component.heroForm.patchValue({ peso: 100 });
    component.onSubmit();
    expect(update).toHaveBeenCalledWith(jasmine.objectContaining({ id: 5, peso: 100 }));
  });

  it('recusa altura e peso fora do intervalo', () => {
    open(null);
    component.heroForm.setValue({ nome: 'X', nomeHeroi: 'Y', altura: 0, peso: -2 });
    component.heroForm.markAllAsTouched();
    expect(component.errorFor('altura')).toContain('maior ou igual');
    expect(component.errorFor('peso')).toContain('maior ou igual');
  });

  it('começa limpo ao reabrir para adicionar depois de editar', () => {
    open(superman);
    open(null);
    expect(component.heroForm.value.nome).toBeNull();
    expect(component.selectedPowers).toEqual([]);
  });

  it('não adiciona o mesmo poder duas vezes e permite remover', () => {
    open(null);
    component.addPower(powers[0]);
    component.addPower(powers[0]);
    expect(component.selectedPowers.length).toBe(1);
    component.removePower(powers[0]);
    expect(component.selectedPowers.length).toBe(0);
  });

  it('adiciona o poder digitado ao apertar Enter, ignorando acento e caixa', () => {
    open(null);
    component.powerInput.setValue('super forca');
    component.addPowerFromInput(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(component.selectedPowers.map((p) => p.id)).toEqual([2]);
    expect(component.powerInput.value).toBe('');
  });

  it('não envia de novo enquanto está salvando', () => {
    open(null);
    component.isLoading = true;
    const save = spyOn(component.saveHero, 'emit');
    component.heroForm.setValue({ nome: 'A', nomeHeroi: 'B', altura: 1.7, peso: 70 });
    component.addPower(powers[0]);
    component.onSubmit();
    expect(save).not.toHaveBeenCalled();
  });
});
