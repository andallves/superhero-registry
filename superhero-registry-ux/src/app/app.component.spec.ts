import { ComponentFixture, TestBed, fakeAsync, flushMicrotasks } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { AppComponent } from './app.component';
import { HeroService } from './core/services/hero.service';
import { SuperpowerService } from './core/services/superpower.service';
import { NotificationService } from './core/services/notification.service';
import { Superhero } from './core/types/hero';
import { Response } from './core/types/response';

const page = (heroes: Superhero[]) => ({ resultado: heroes }) as Response<Superhero>;
const hero = (id: number, nomeHeroi: string): Superhero =>
  ({ id, nome: `Nome ${id}`, nomeHeroi, altura: 1.8, peso: 80, heroisSuperPoderes: [] });

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let app: AppComponent;
  let heroService: jasmine.SpyObj<HeroService>;
  let notification: jasmine.SpyObj<NotificationService>;

  beforeEach(async () => {
    heroService = jasmine.createSpyObj<HeroService>('HeroService', ['getAllHeroes', 'getById', 'saveHero', 'updateHero', 'deleteHero']);
    heroService.getAllHeroes.and.returnValue(of(page([hero(1, 'Superman'), hero(2, 'Flash')])));
    notification = jasmine.createSpyObj<NotificationService>('NotificationService', ['confirm', 'success', 'error']);
    const superpowers = jasmine.createSpyObj<SuperpowerService>('SuperpowerService', ['getAllSuperpowers']);
    superpowers.getAllSuperpowers.and.returnValue(of({ resultado: [] } as unknown as Response<never>));

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        { provide: HeroService, useValue: heroService },
        { provide: SuperpowerService, useValue: superpowers },
        { provide: NotificationService, useValue: notification },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    app = fixture.componentInstance;
    fixture.detectChanges();
  });

  const cards = () => (fixture.nativeElement as HTMLElement).querySelectorAll('app-hero-card').length;

  it('carrega e mostra os heróis', () => {
    expect(app.isLoading).toBeFalse();
    expect(cards()).toBe(2);
  });

  it('mostra uma mensagem com "tentar novamente" quando a API falha', () => {
    heroService.getAllHeroes.and.returnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    app.getAllHeroes();
    fixture.detectChanges();
    const alert = (fixture.nativeElement as HTMLElement).querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('Não foi possível carregar os heróis');
  });

  it('cancelar a exclusão não trava a tela nem chama a API', fakeAsync(() => {
    notification.confirm.and.resolveTo(false);
    app.handleDelete(hero(1, 'Superman'));
    flushMicrotasks();
    fixture.detectChanges();
    expect(heroService.deleteHero).not.toHaveBeenCalled();
    expect(app.isSaving).toBeFalse();
    expect(cards()).toBe(2);
  }));

  it('exclui o herói confirmado e tira da lista', fakeAsync(() => {
    notification.confirm.and.resolveTo(true);
    heroService.deleteHero.and.returnValue(of(hero(1, 'Superman')));
    app.handleDelete(hero(1, 'Superman'));
    flushMicrotasks();
    fixture.detectChanges();
    expect(heroService.deleteHero).toHaveBeenCalledWith(1);
    expect(cards()).toBe(1);
  }));

  it('mantém o modal aberto e libera o botão quando salvar falha', fakeAsync(() => {
    app.addButtonClick();
    notification.confirm.and.resolveTo(true);
    heroService.saveHero.and.returnValue(throwError(() => new HttpErrorResponse({ status: 400, error: { erros: ['Nome já existe.'] } })));
    app.handleSave(hero(0, 'Novo'));
    flushMicrotasks();
    expect(app.showModal).toBeTrue();
    expect(app.isSaving).toBeFalse();
    expect(notification.error).toHaveBeenCalledWith('Nome já existe.');
  }));

  it('fecha o modal e recarrega a lista quando salva', fakeAsync(() => {
    app.addButtonClick();
    notification.confirm.and.resolveTo(true);
    heroService.saveHero.and.returnValue(of(hero(3, 'Novo')));
    app.handleSave(hero(0, 'Novo'));
    flushMicrotasks();
    expect(app.showModal).toBeFalse();
    expect(heroService.getAllHeroes).toHaveBeenCalledTimes(2);
  }));

  it('busca por ID e mostra lista vazia quando não encontra', () => {
    heroService.getById.and.returnValue(throwError(() => new HttpErrorResponse({ status: 404 })));
    app.handleSearchById(99);
    fixture.detectChanges();
    expect(cards()).toBe(0);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Nenhum herói encontrado.');
    expect(notification.error).not.toHaveBeenCalled();
  });

  it('filtra pelo nome sem chamar a API de novo', () => {
    app.handleSearchByName('flash');
    fixture.detectChanges();
    expect(cards()).toBe(1);
    expect(heroService.getAllHeroes).toHaveBeenCalledTimes(1);
  });
});
