import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StaffCreate } from './staff-create';

describe('StaffCreate', () => {
  let component: StaffCreate;
  let fixture: ComponentFixture<StaffCreate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StaffCreate]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StaffCreate);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
