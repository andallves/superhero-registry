import { ResultComponent } from './result.component';

describe('ResultComponent', () => {
  it('escreve a quantidade no singular e no plural', () => {
    const component = new ResultComponent();
    component.totalSuperHeroes = 0;
    expect(component.subtitle).toBe('Nenhum super-herói encontrado');
    component.totalSuperHeroes = 1;
    expect(component.subtitle).toBe('1 super-herói encontrado');
    component.totalSuperHeroes = 3;
    expect(component.subtitle).toBe('3 super-heróis encontrados');
  });
});
