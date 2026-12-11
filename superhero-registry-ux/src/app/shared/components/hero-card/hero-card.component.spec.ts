import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeroCardComponent } from './hero-card.component';

describe('HeroCardComponent', () => {
  let fixture: ComponentFixture<HeroCardComponent>;
  let component: HeroCardComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HeroCardComponent] }).compileComponents();
    fixture = TestBed.createComponent(HeroCardComponent);
    component = fixture.componentInstance;
    component.hero = { id: 3, nome: 'Barry Allen', nomeHeroi: 'Flash', altura: 1.82, peso: 80, heroisSuperPoderes: [{ superPoderId: 1 }] };
    component.allPowers = [{ id: 1, nome: 'Supervelocidade', descricao: '' }];
    fixture.detectChanges();
  });

  it('mostra os dados com unidade e o nome dos poderes', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Flash');
    expect(text).toContain('1,82 m');
    expect(text).toContain('80 kg');
    expect(text).toContain('Supervelocidade');
  });

  it('tem botões acessíveis que avisam o pai', () => {
    const el = fixture.nativeElement as HTMLElement;
    const edit = spyOn(component.editHeroClicked, 'emit');
    const del = spyOn(component.deleteHeroClicked, 'emit');
    el.querySelector<HTMLButtonElement>('[aria-label="Editar Flash"]')!.click();
    el.querySelector<HTMLButtonElement>('[aria-label="Excluir Flash"]')!.click();
    expect(edit).toHaveBeenCalledWith(3);
    expect(del).toHaveBeenCalledWith(3);
  });
});
