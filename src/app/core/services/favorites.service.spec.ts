import { TestBed } from '@angular/core/testing';
import { FavoritesService } from './favorites.service';
import { Product } from '../models/product.model';

const mockProduct: Product = {
  id: '1',
  title: 'Test Product',
  price: 29.99,
  description: 'A test product',
  category: 'test',
  image: 'https://example.com/img.png',
  rating: { rate: 4.0, count: 100 }
};

const mockProduct2: Product = {
  id: '2',
  title: 'Another Product',
  price: 59.99,
  description: 'Another product',
  category: 'electronics',
  image: 'https://example.com/img2.png',
  rating: { rate: 3.5, count: 50 }
};

describe('FavoritesService', () => {
  let service: FavoritesService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [FavoritesService] });
    service = TestBed.inject(FavoritesService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getFavorites()', () => {
    it('should return an observable of empty array when no favorites', async () => {
      const favs = await new Promise<Product[]>(resolve => {
        service.getFavorites().subscribe(resolve);
      });
      expect(favs).toEqual([]);
    });
  });

  describe('toggleFavorite()', () => {
    it('should add a product when not yet a favorite', async () => {
      service.toggleFavorite(mockProduct);
      const favs = await new Promise<Product[]>(resolve => {
        service.getFavorites().subscribe(resolve);
      });
      expect(favs.length).toBe(1);
      expect(favs[0].id).toBe('1');
    });

    it('should remove a product when it is already a favorite', async () => {
      service.toggleFavorite(mockProduct);
      service.toggleFavorite(mockProduct);
      const favs = await new Promise<Product[]>(resolve => {
        service.getFavorites().subscribe(resolve);
      });
      expect(favs.length).toBe(0);
    });

    it('should handle multiple products independently', async () => {
      service.toggleFavorite(mockProduct);
      service.toggleFavorite(mockProduct2);
      const favs = await new Promise<Product[]>(resolve => {
        service.getFavorites().subscribe(resolve);
      });
      expect(favs.length).toBe(2);
    });
  });

  describe('isFavorite()', () => {
    it('should return false for a product not in favorites', () => {
      expect(service.isFavorite('1')).toBe(false);
    });

    it('should return true after adding a product', () => {
      service.toggleFavorite(mockProduct);
      expect(service.isFavorite('1')).toBe(true);
    });

    it('should return false after removing a product', () => {
      service.toggleFavorite(mockProduct);
      service.toggleFavorite(mockProduct);
      expect(service.isFavorite('1')).toBe(false);
    });
  });

  describe('removeFavorite()', () => {
    it('should remove a specific product by id', async () => {
      service.toggleFavorite(mockProduct);
      service.toggleFavorite(mockProduct2);
      service.removeFavorite('1');
      const favs = await new Promise<Product[]>(resolve => {
        service.getFavorites().subscribe(resolve);
      });
      expect(favs.length).toBe(1);
      expect(favs[0].id).toBe('2');
    });
  });

  describe('localStorage persistence', () => {
    it('should persist favorites to localStorage on toggle', () => {
      service.toggleFavorite(mockProduct);
      const stored = localStorage.getItem('favorites');
      expect(stored).not.toBeNull();
      const parsed = JSON.parse(stored!);
      expect(parsed.length).toBe(1);
      expect(parsed[0].id).toBe('1');
    });

    it('should load existing favorites from localStorage on init', () => {
      localStorage.setItem('favorites', JSON.stringify([mockProduct]));
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({ providers: [FavoritesService] });
      const freshService = TestBed.inject(FavoritesService);

      expect(freshService.isFavorite('1')).toBe(true);
      expect(freshService.getSnapshot().length).toBe(1);
    });
  });

  describe('syncFavorite() and syncFavorites()', () => {
    it('should update an existing favorite when syncFavorite is called', () => {
      service.toggleFavorite(mockProduct);
      const updated = { ...mockProduct, price: 49.99, title: 'Updated' };
      service.syncFavorite(updated);

      const snapshot = service.getSnapshot();
      expect(snapshot.length).toBe(1);
      expect(snapshot[0].price).toBe(49.99);
      expect(snapshot[0].title).toBe('Updated');
    });

    it('should sync all favorites with fresh products and drop removed ones', () => {
      service.toggleFavorite(mockProduct);
      service.toggleFavorite(mockProduct2);
      const freshList = [{ ...mockProduct, price: 19.99 }];
      service.syncFavorites(freshList);

      const snapshot = service.getSnapshot();
      expect(snapshot.length).toBe(1);
      expect(snapshot[0].id).toBe('1');
      expect(snapshot[0].price).toBe(19.99);
    });
  });
});
