import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { HeroService } from './hero.service';
import { environment } from '../../../environments/environment';
import { Superhero } from '../types/hero';

describe('HeroService', () => {
  let service: HeroService;
  let http: HttpTestingController;
  const api = environment.apiUrl;
  const hero: Superhero = { id: 1, nome: 'Clark Kent', nomeHeroi: 'Superman', altura: 1.9, peso: 95, heroisSuperPoderes: [] };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(HeroService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista os heróis', () => {
    service.getAllHeroes().subscribe((res) => expect(res.resultado).toEqual([hero]));
    const req = http.expectOne(`${api}/heroi`);
    expect(req.request.method).toBe('GET');
    req.flush({ resultado: [hero] });
  });

  it('busca um herói pelo id', () => {
    service.getById(1).subscribe((res) => expect(res).toEqual(hero));
    http.expectOne(`${api}/heroi/1`).flush(hero);
  });

  it('cadastra com POST', () => {
    service.saveHero(hero).subscribe();
    const req = http.expectOne(`${api}/heroi`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(hero);
    req.flush(hero);
  });

  it('atualiza com PUT na rota do id', () => {
    service.updateHero(1, hero).subscribe();
    const req = http.expectOne(`${api}/heroi/1`);
    expect(req.request.method).toBe('PUT');
    req.flush(hero);
  });

  it('desativa com DELETE', () => {
    service.deleteHero(1).subscribe();
    const req = http.expectOne(`${api}/heroi/desativar/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
