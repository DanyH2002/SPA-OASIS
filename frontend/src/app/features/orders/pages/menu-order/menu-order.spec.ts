import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MenuOrder } from './menu-order';

describe('MenuOrder', () => {
  let component: MenuOrder;
  let fixture: ComponentFixture<MenuOrder>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuOrder]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MenuOrder);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
