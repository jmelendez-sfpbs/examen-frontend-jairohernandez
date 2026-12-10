import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { ProductService } from '../../core/services/product.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { Product } from '../../core/models/product.model';

type SortOption = 'alpha-asc' | 'alpha-desc' | 'price-asc' | 'price-desc';

const SORT_COMPARATORS: Record<SortOption, (a: Product, b: Product) => number> = {
  'alpha-asc': (a, b) => a.title.localeCompare(b.title),
  'alpha-desc': (a, b) => b.title.localeCompare(a.title),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price
};

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [FormsModule, ProductCardComponent],
  templateUrl: './products.component.html',
  styleUrl: './products.component.scss'
})
export class ProductsComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly favoritesService = inject(FavoritesService);
  private readonly router = inject(Router);

  /*
   * Guardo el estado de la vista en signals. La app es zoneless (sin zone.js),
   * así que cambiar propiedades normales dentro de los callbacks HTTP no
   * dispararía la detección de cambios.
   */
  readonly products = signal<Product[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  readonly searchTerm = signal('');
  readonly sortOption = signal<SortOption>('alpha-asc');

  /* Calculo la lista filtrada y ordenada solo cuando cambian los productos, la búsqueda o el orden */
  readonly filteredProducts = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const matches = this.products().filter(
      p => !term || p.title.toLowerCase().includes(term) || p.description.toLowerCase().includes(term)
    );
    return matches.sort(SORT_COMPARATORS[this.sortOption()]);
  });

  /* Manejo el estado del modal de edición (CRUD extra) */
  readonly editingProduct = signal<Product | null>(null);
  editForm: Partial<Product> = {}; // Los cambios de ngModel llegan por eventos del DOM, así que me basta con un objeto normal
  readonly isSaving = signal(false);
  readonly saveError = signal('');

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.productService.getProducts().subscribe({
      next: products => {
        this.products.set(products);
        this.favoritesService.syncFavorites(products);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Error en la carga de datos. No se pudo conectar con el servidor. Por favor, verifica tu conexión e intenta nuevamente.');
        this.isLoading.set(false);
      }
    });
  }

  onViewDetail(product: Product): void {
    this.router.navigate(['/products', product.id]);
  }

  onToggleFavorite(product: Product): void {
    this.favoritesService.toggleFavorite(product);
  }

  onDeleteProduct(product: Product): void {
    if (!confirm(`¿Eliminar "${product.title}"?`)) return;
    this.productService.deleteProduct(product.id).subscribe({
      next: () => {
        this.products.update(list => list.filter(p => p.id !== product.id));
        this.favoritesService.removeFavorite(product.id);
      },
      error: () => alert('Error al eliminar el producto.')
    });
  }

  onEditProduct(product: Product): void {
    this.editingProduct.set(product);
    this.editForm = {
      title: product.title,
      price: product.price,
      description: product.description,
      category: product.category,
      image: product.image
    };
    this.saveError.set('');
  }

  closeEditModal(): void {
    this.editingProduct.set(null);
    this.editForm = {};
    this.saveError.set('');
  }

  saveProduct(): void {
    const target = this.editingProduct();
    if (!target) return;
    this.isSaving.set(true);
    this.saveError.set('');

    const payload: Product = { ...target, ...this.editForm };

    this.productService.updateProduct(target.id, payload).subscribe({
      next: updated => {
        this.products.update(list => list.map(p => (p.id === updated.id ? updated : p)));
        this.favoritesService.syncFavorite(updated);
        this.closeEditModal();
        this.isSaving.set(false);
      },
      error: () => {
        this.saveError.set('No se pudo guardar. Intenta de nuevo.');
        this.isSaving.set(false);
      }
    });
  }
}
