import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CurrencyPipe, NgClass } from '@angular/common';
import { Product } from '../../../core/models/product.model';
import { FavoritesService } from '../../../core/services/favorites.service';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CurrencyPipe, NgClass],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.scss'
})
export class ProductCardComponent {
  /** Recibo el producto a mostrar */
  @Input({ required: true }) product!: Product;

  /**
   * Cuando es true, oculto los botones "Ver detalle" y editar, y solo muestro
   * el botón "Eliminar favorito" (lo uso en la página de Favoritos).
   */
  @Input() favoritesOnly = false;

  /** Emito el evento al hacer clic en "Ver detalle" */
  @Output() viewDetail = new EventEmitter<Product>();

  /** Emito el evento al hacer clic en el botón de favorito */
  @Output() toggleFavorite = new EventEmitter<Product>();

  /** Emito el evento al hacer clic en eliminar (CRUD extra) */
  @Output() deleteProduct = new EventEmitter<Product>();

  /** Emito el evento al hacer clic en editar (CRUD extra) */
  @Output() editProduct = new EventEmitter<Product>();

  private readonly favoritesService = inject(FavoritesService);

  get isFavorite(): boolean {
    return this.favoritesService.isFavorite(this.product.id);
  }

  /** Dejo fijo el arreglo de 5 valores para las estrellas, para no recrearlo en cada ciclo de detección de cambios */
  readonly stars = [1, 2, 3, 4, 5];

  onViewDetail(): void {
    this.viewDetail.emit(this.product);
  }

  onToggleFavorite(): void {
    this.toggleFavorite.emit(this.product);
  }

  onDeleteProduct(): void {
    this.deleteProduct.emit(this.product);
  }

  onEditProduct(): void {
    this.editProduct.emit(this.product);
  }
}
