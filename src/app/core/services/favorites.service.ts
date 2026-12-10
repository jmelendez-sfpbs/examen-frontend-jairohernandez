import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Product } from '../models/product.model';

const STORAGE_KEY = 'favorites';

@Injectable({
  providedIn: 'root'
})
export class FavoritesService {
  private readonly favoritesSubject = new BehaviorSubject<Product[]>(this.loadFromStorage());

  /** Expongo como Observable la lista de productos favoritos */
  getFavorites(): Observable<Product[]> {
    return this.favoritesSubject.asObservable();
  }

  /** Devuelvo el valor actual de favoritos */
  getSnapshot(): Product[] {
    return this.favoritesSubject.getValue();
  }

  /** Verifico si un producto está marcado como favorito */
  isFavorite(id: string): boolean {
    return this.favoritesSubject.getValue().some(p => p.id === id);
  }

  /** Agrego o quito un producto de favoritos */
  toggleFavorite(product: Product): void {
    const current = this.favoritesSubject.getValue();
    const updated = this.isFavorite(product.id)
      ? current.filter(p => p.id !== product.id)
      : [...current, product];
    this.persist(updated);
  }

  /** Quito un producto de favoritos */
  removeFavorite(id: string): void {
    const updated = this.favoritesSubject.getValue().filter(p => p.id !== id);
    this.persist(updated);
  }

  /** Actualizo un producto favorito si ya está guardado */
  syncFavorite(updated: Product): void {
    if (!this.isFavorite(updated.id)) return;
    const list = this.favoritesSubject.getValue().map(p => (p.id === updated.id ? updated : p));
    this.persist(list);
  }

  /** Sincronizo los favoritos guardados con los datos actuales de la API */
  syncFavorites(products: Product[]): void {
    const current = this.favoritesSubject.getValue();
    if (current.length === 0) return;
    const byId = new Map(products.map(p => [p.id, p]));
    const synced = current
      .filter(fav => byId.has(fav.id))
      .map(fav => byId.get(fav.id)!);
    this.persist(synced);
  }

  private persist(products: Product[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    this.favoritesSubject.next(products);
  }

  private loadFromStorage(): Product[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Product[]) : [];
    } catch {
      return [];
    }
  }
}
