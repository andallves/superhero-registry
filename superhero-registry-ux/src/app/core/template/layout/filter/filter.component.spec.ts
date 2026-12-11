import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilterComponent } from './filter.component';

describe('FilterComponent', () => {
  let fixture: ComponentFixture<FilterComponent>;
  let component: FilterComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FilterComponent] }).compileComponents();
    fixture = TestBed.createComponent(FilterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('busca por ID quando o texto é um número', () => {
    const spy = spyOn(component.searchById, 'emit');
    component.term = ' 7 ';
    component.onSearch();
    expect(spy).toHaveBeenCalledWith(7);
    expect(component.showClearButton).toBeTrue();
  });

  it('filtra por nome quando o texto não é um número', () => {
    const byId = spyOn(component.searchById, 'emit');
    const byName = spyOn(component.searchByName, 'emit');
    component.term = 'Superman';
    component.onSearch();
    expect(byName).toHaveBeenCalledWith('Superman');
    expect(byId).not.toHaveBeenCalled();
  });

  it('limpa a busca e avisa o pai', () => {
    const clear = spyOn(component.clearFilter, 'emit');
    component.term = 'Flash';
    component.onSearch();
    component.onClear();
    expect(component.term).toBe('');
    expect(clear).toHaveBeenCalled();
    expect(component.showClearButton).toBeFalse();
  });

  it('não emite nada ao buscar com o campo vazio', () => {
    const byId = spyOn(component.searchById, 'emit');
    const byName = spyOn(component.searchByName, 'emit');
    component.term = '   ';
    component.onSearch();
    expect(byId).not.toHaveBeenCalled();
    expect(byName).not.toHaveBeenCalled();
  });
});
