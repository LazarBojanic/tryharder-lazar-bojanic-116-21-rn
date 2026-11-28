import { Injectable, signal } from '@angular/core';
import { Platform } from '../models/platform.model';
import { MOCK_PLATFORMS } from '../mock-data/mock-platforms';

@Injectable({ providedIn: 'root' })
export class PlatformService {
  private _platforms = signal<Platform[]>(MOCK_PLATFORMS);

  get platforms() {
    return this._platforms.asReadonly();
  }

  getPlatform(id: string): Platform | undefined {
    return this._platforms().find((p) => p.id === id);
  }

  addPlatform(platform: Omit<Platform, 'id'>): Platform {
    const newPlatform: Platform = {
      ...platform,
      id: crypto.randomUUID(),
    };
    this._platforms.update((platforms) => [...platforms, newPlatform]);
    return newPlatform;
  }

  updatePlatform(id: string, patch: Partial<Platform>): void {
    this._platforms.update((platforms) =>
      platforms.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    );
  }

  deletePlatform(id: string): void {
    this._platforms.update((platforms) => platforms.filter((p) => p.id !== id));
  }
}
