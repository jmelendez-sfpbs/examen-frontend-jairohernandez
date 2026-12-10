import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductService } from './product.service';
import { Product } from '../models/product.model';

const mockProducts: Product[] = [
  {
    id: '1',
    title: 'Test Product',
    price: 29.99,
    description: 'A test product',
    category: 'test',
    image: 'https://example.com/img.png',
    rating: { rate: 4.0, count: 100 }
  },
  {
    id: '2',
    title: 'Another Product',
    price: 59.99,
    description: 'Another test product',
    category: 'electronics',
    image: 'https://example.com/img2.png',
    rating: { rate: 3.5, count: 200 }
  }
];

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProductService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getProducts()', () => {
    it('should return an observable of Product[]', () => {
      let result: Product[] | undefined;

      service.getProducts().subscribe(products => {
        result = products;
      });

      const req = httpMock.expectOne('http://localhost:3000/product');
      expect(req.request.method).toBe('GET');
      req.flush(mockProducts);

      expect(result).toEqual(mockProducts);
      expect(result?.length).toBe(2);
    });

    it('should use the correct endpoint from environment', () => {
      service.getProducts().subscribe();
      const req = httpMock.expectOne(r => r.url.endsWith('/product'));
      expect(req.request.url).toContain('/product');
      req.flush([]);
    });
  });

  describe('getProductById()', () => {
    it('should return a single product by id', () => {
      let result: Product | undefined;

      service.getProductById('1').subscribe(p => {
        result = p;
      });

      const req = httpMock.expectOne('http://localhost:3000/product/1');
      expect(req.request.method).toBe('GET');
      req.flush(mockProducts[0]);

      expect(result).toEqual(mockProducts[0]);
      expect(result?.id).toBe('1');
    });

    it('should use the correct endpoint with the given id', () => {
      service.getProductById('42').subscribe();
      const req = httpMock.expectOne(r => r.url.endsWith('/product/42'));
      expect(req.request.url).toContain('/42');
      req.flush({});
    });
  });

  describe('updateProduct()', () => {
    it('should send a PUT request with the given data', () => {
      const patch = { title: 'Updated Title', price: 99.99 };
      let result: Product | undefined;

      service.updateProduct('1', patch).subscribe(p => {
        result = p;
      });

      const req = httpMock.expectOne('http://localhost:3000/product/1');
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(patch);
      req.flush({ ...mockProducts[0], ...patch });

      expect(result?.title).toBe('Updated Title');
    });
  });

  describe('deleteProduct()', () => {
    it('should send a DELETE request for the given id', () => {
      service.deleteProduct('1').subscribe();
      const req = httpMock.expectOne('http://localhost:3000/product/1');
      expect(req.request.method).toBe('DELETE');
      req.flush(null);
    });
  });
});
