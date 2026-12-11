import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InventoryCafe } from './inventory-cafe';

describe('InventoryCafe', () => {
  let component: InventoryCafe;
  let fixture: ComponentFixture<InventoryCafe>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InventoryCafe]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InventoryCafe);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
