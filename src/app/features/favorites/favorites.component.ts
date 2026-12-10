import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { FavoritesService } from '../../core/services/favorites.service';
import { Product } from '../../core/models/product.model';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [AsyncPipe, RouterLink, ProductCardComponent],
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.scss'
})
export class FavoritesComponent {
  private readonly favoritesService = inject(FavoritesService);
  private readonly router = inject(Router);

  /** Obtengo la lista reactiva de favoritos desde el BehaviorSubject */
  favorites$ = this.favoritesService.getFavorites();

  onViewDetail(product: Product): void {
    this.router.navigate(['/products', product.id]);
  }

  onRemoveFavorite(product: Product): void {
    this.favoritesService.removeFavorite(product.id);
  }
}
