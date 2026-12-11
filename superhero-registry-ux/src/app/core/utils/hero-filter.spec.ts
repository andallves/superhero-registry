import { filterHeroesByName, normalizeText, parseHeroId } from './hero-filter';
import { Superhero } from '../types/hero';

const hero = (id: number, nome: string, nomeHeroi: string): Superhero =>
  ({ id, nome, nomeHeroi, altura: 1.8, peso: 80, heroisSuperPoderes: [] });

describe('hero-filter', () => {
  const heroes = [hero(1, 'Diana Prince', 'Mulher-Maravilha'), hero(2, 'Barry Allen', 'Flash')];

  it('normaliza acentos, hífens e caixa', () => {
    expect(normalizeText('  Mulher-Maravilha ')).toBe('mulher maravilha');
    expect(normalizeText('Ação')).toBe('acao');
  });

  it('filtra pelo nome real ou de herói, sem depender de acento', () => {
    expect(filterHeroesByName(heroes, 'mulher maravilha').map((h) => h.id)).toEqual([1]);
    expect(filterHeroesByName(heroes, 'allen').map((h) => h.id)).toEqual([2]);
    expect(filterHeroesByName(heroes, '')).toBe(heroes);
  });

  it('só aceita IDs inteiros positivos', () => {
    expect(parseHeroId(' 42 ')).toBe(42);
    expect(parseHeroId('0')).toBeNull();
    expect(parseHeroId('4a')).toBeNull();
    expect(parseHeroId('1.5')).toBeNull();
  });
});
