import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SuperpowerService } from './superpower.service';
import { environment } from '../../../environments/environment';

describe('SuperpowerService', () => {
  it('lista os superpoderes', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const service = TestBed.inject(SuperpowerService);
    const http = TestBed.inject(HttpTestingController);

    service.getAllSuperpowers().subscribe((res) => expect(res.resultado.length).toBe(1));
    http.expectOne(`${environment.apiUrl}/super-poder`).flush({ resultado: [{ id: 1, nome: 'Voo', descricao: '' }] });
    http.verify();
  });
});
