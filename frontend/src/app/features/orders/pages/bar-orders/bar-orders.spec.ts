import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BarOrders } from './bar-orders';

describe('BarOrders', () => {
  let component: BarOrders;
  let fixture: ComponentFixture<BarOrders>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BarOrders]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BarOrders);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
