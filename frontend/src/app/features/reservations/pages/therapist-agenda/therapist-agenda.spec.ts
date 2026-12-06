import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TherapistAgenda } from './therapist-agenda';

describe('TherapistAgenda', () => {
  let component: TherapistAgenda;
  let fixture: ComponentFixture<TherapistAgenda>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TherapistAgenda]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TherapistAgenda);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
