import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReservationCatalog } from './reservation-catalog';

describe('ReservationCatalog', () => {
  let component: ReservationCatalog;
  let fixture: ComponentFixture<ReservationCatalog>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReservationCatalog]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReservationCatalog);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
