import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InventorySpa } from './inventory-spa';

describe('InventorySpa', () => {
  let component: InventorySpa;
  let fixture: ComponentFixture<InventorySpa>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InventorySpa]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InventorySpa);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
