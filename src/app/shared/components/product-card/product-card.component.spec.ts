import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { ProductCardComponent } from './product-card.component';
import { FavoritesService } from '../../../core/services/favorites.service';
import { Product } from '../../../core/models/product.model';

const mockProduct: Product = {
  id: '1',
  title: 'Test Backpack',
  price: 109.95,
  description: 'A great backpack',
  category: "men's clothing",
  image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png',
  rating: { rate: 3.9, count: 120 }
};

describe('ProductCardComponent', () => {
  let component: ProductCardComponent;
  let fixture: ComponentFixture<ProductCardComponent>;
  let isFavoriteMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    isFavoriteMock = vi.fn().mockReturnValue(false);

    const favoritesServiceStub = {
      isFavorite: isFavoriteMock,
      toggleFavorite: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [ProductCardComponent],
      providers: [
        { provide: FavoritesService, useValue: favoritesServiceStub }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductCardComponent);
    component = fixture.componentInstance;
    component.product = mockProduct;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('@Input product', () => {
    it('should display the product title', () => {
      const compiled: HTMLElement = fixture.nativeElement;
      expect(compiled.textContent).toContain('Test Backpack');
    });

    it('should display the product price', () => {
      const compiled: HTMLElement = fixture.nativeElement;
      expect(compiled.textContent).toContain('109.95');
    });

    it('should display the product category badge', () => {
      const compiled: HTMLElement = fixture.nativeElement;
      expect(compiled.textContent?.toLowerCase()).toContain("men's clothing");
    });

    it('should render 5 star elements', () => {
      expect(component.stars).toEqual([1, 2, 3, 4, 5]);
    });

    it('should display product image with correct src', () => {
      const img: HTMLImageElement = fixture.nativeElement.querySelector('img');
      expect(img.src).toBe(mockProduct.image);
    });
  });

  describe('isFavorite getter', () => {
    it('should return true when FavoritesService returns true', () => {
      isFavoriteMock.mockReturnValue(true);
      expect(component.isFavorite).toBe(true);
    });

    it('should return false when FavoritesService returns false', () => {
      isFavoriteMock.mockReturnValue(false);
      expect(component.isFavorite).toBe(false);
    });
  });

  describe('@Output viewDetail', () => {
    it('should emit the product when onViewDetail is called', () => {
      let emittedProduct: Product | undefined;
      component.viewDetail.subscribe((p: Product) => (emittedProduct = p));
      component.onViewDetail();
      expect(emittedProduct).toEqual(mockProduct);
    });
  });

  describe('@Output toggleFavorite', () => {
    it('should emit the product when onToggleFavorite is called', () => {
      let emittedProduct: Product | undefined;
      component.toggleFavorite.subscribe((p: Product) => (emittedProduct = p));
      component.onToggleFavorite();
      expect(emittedProduct).toEqual(mockProduct);
    });
  });

  describe('@Output deleteProduct', () => {
    it('should emit the product when onDeleteProduct is called', () => {
      let emittedProduct: Product | undefined;
      component.deleteProduct.subscribe((p: Product) => (emittedProduct = p));
      component.onDeleteProduct();
      expect(emittedProduct).toEqual(mockProduct);
    });
  });

  describe('@Output editProduct', () => {
    it('should emit the product when onEditProduct is called', () => {
      let emittedProduct: Product | undefined;
      component.editProduct.subscribe((p: Product) => (emittedProduct = p));
      component.onEditProduct();
      expect(emittedProduct).toEqual(mockProduct);
    });
  });

  describe('favoritesOnly mode', () => {
    let favOnlyFixture: ComponentFixture<ProductCardComponent>;
    let favOnlyComponent: ProductCardComponent;

    beforeEach(async () => {
      favOnlyFixture = TestBed.createComponent(ProductCardComponent);
      favOnlyComponent = favOnlyFixture.componentInstance;
      favOnlyComponent.product = mockProduct;
      // Asigno favoritesOnly ANTES del primer detectChanges para evitar ExpressionChangedAfterChecked
      favOnlyComponent.favoritesOnly = true;
      favOnlyFixture.detectChanges();
    });

    it('should not show "Ver detalle" button when favoritesOnly is true', () => {
      const compiled: HTMLElement = favOnlyFixture.nativeElement;
      expect(compiled.textContent).not.toContain('Ver detalle');
    });

    it('should show "Eliminar favorito" button when favoritesOnly is true', () => {
      const compiled: HTMLElement = favOnlyFixture.nativeElement;
      expect(compiled.textContent).toContain('Eliminar favorito');
    });
  });
});
