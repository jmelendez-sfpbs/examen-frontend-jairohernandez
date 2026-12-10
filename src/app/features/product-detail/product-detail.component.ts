import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Location, CurrencyPipe, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { Product } from '../../core/models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CurrencyPipe, NgClass, FormsModule],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss'
})
export class ProductDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly productService = inject(ProductService);
  private readonly favoritesService = inject(FavoritesService);

  /*
   * Guardo el estado de la vista en signals. La app es zoneless (sin zone.js),
   * así que cambiar propiedades normales dentro de los callbacks HTTP no
   * dispararía la detección de cambios.
   */
  readonly product = signal<Product | null>(null);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');

  /* Manejo el estado de edición (CRUD extra) */
  readonly isEditing = signal(false);
  editForm: Partial<Product> = {}; // Los cambios de ngModel llegan por eventos del DOM, así que me basta con un objeto normal
  readonly isSaving = signal(false);
  readonly saveError = signal('');

  readonly stars = [1, 2, 3, 4, 5];

  ngOnInit(): void {
    this.retry();
  }

  retry(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.loadProduct(id);
  }

  loadProduct(id: string): void {
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.productService.getProductById(id).subscribe({
      next: product => {
        this.product.set(product);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Error en la carga de datos. No se pudo conectar con el servidor. Por favor, verifica tu conexión e intenta nuevamente.');
        this.isLoading.set(false);
      }
    });
  }

  get isFavorite(): boolean {
    const current = this.product();
    return current ? this.favoritesService.isFavorite(current.id) : false;
  }

  onToggleFavorite(): void {
    const current = this.product();
    if (current) this.favoritesService.toggleFavorite(current);
  }

  goBack(): void {
    this.location.back();
  }

  /* Edito y elimino el producto (CRUD extra) */
  startEdit(): void {
    const current = this.product();
    if (!current) return;
    this.editForm = {
      title: current.title,
      price: current.price,
      description: current.description,
      category: current.category,
      image: current.image
    };
    this.isEditing.set(true);
    this.saveError.set('');
  }

  cancelEdit(): void {
    this.isEditing.set(false);
    this.editForm = {};
    this.saveError.set('');
  }

  saveProduct(): void {
    const current = this.product();
    if (!current) return;
    this.isSaving.set(true);
    this.saveError.set('');

    const payload: Product = { ...current, ...this.editForm };

    this.productService.updateProduct(current.id, payload).subscribe({
      next: updated => {
        this.product.set(updated);
        this.favoritesService.syncFavorite(updated);
        this.isEditing.set(false);
        this.isSaving.set(false);
      },
      error: () => {
        this.saveError.set('No se pudo guardar. Intenta de nuevo.');
        this.isSaving.set(false);
      }
    });
  }

  deleteProduct(): void {
    const current = this.product();
    if (!current || !confirm(`¿Eliminar "${current.title}"?`)) return;
    this.productService.deleteProduct(current.id).subscribe({
      next: () => {
        this.favoritesService.removeFavorite(current.id);
        this.router.navigate(['/']);
      },
      error: () => alert('Error al eliminar el producto.')
    });
  }
}
