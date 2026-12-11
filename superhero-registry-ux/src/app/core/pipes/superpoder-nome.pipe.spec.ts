import { SuperpoderNomePipe } from './superpoder-nome.pipe';

describe('SuperpoderNomePipe', () => {
  const pipe = new SuperpoderNomePipe();
  const poderes = [{ id: 1, nome: 'Voo' }, { id: 2, nome: 'Força' }];

  it('mostra o nome do poder', () => {
    expect(pipe.transform(2, poderes)).toBe('Força');
  });

  it('avisa quando o poder não existe ou a lista ainda não carregou', () => {
    expect(pipe.transform(9, poderes)).toBe('Poder desconhecido');
    expect(pipe.transform(1, [])).toBe('Poder desconhecido');
  });
});
