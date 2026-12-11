import { Superhero } from '../types/hero';

/** Remove acentos e caixa para comparar textos ("Mulher-Maravilha" = "mulher maravilha") */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[-_]+/g, ' ')
    .toLowerCase()
    .trim();
}

/** Filtra pelo nome real ou pelo nome de herói */
export function filterHeroesByName(heroes: Superhero[], term: string): Superhero[] {
  const query = normalizeText(term);
  if (!query) return heroes;
  return heroes.filter(
    (hero) => normalizeText(hero.nome).includes(query) || normalizeText(hero.nomeHeroi).includes(query),
  );
}

/** Um ID válido é um número inteiro positivo, sem outros caracteres */
export function parseHeroId(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const id = Number(trimmed);
  return id > 0 ? id : null;
}
