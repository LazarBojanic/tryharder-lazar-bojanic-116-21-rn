import { Injectable, inject, signal } from '@angular/core';
import { GameLibraryEntry } from '../models/game-entry.model';
import { MOCK_ENTRIES } from '../mock-data/mock-entries';
import { GameService } from './game.service';
import { OperationErrorService } from './operation-error.service';

export type EntryScope = 'MINE' | 'ALL';

export interface EntryFilter {
  title?: string;
  statuses?: string[];
  dateFrom?: Date;
  dateTo?: Date;
}

@Injectable({ providedIn: 'root' })
export class GameLibraryService {
  private _entries = signal<GameLibraryEntry[]>(MOCK_ENTRIES);
  private gameService = inject(GameService);
  private operationErrorService = inject(OperationErrorService);

  get entries() {
    return this._entries.asReadonly();
  }

  getEntryById(id: string): GameLibraryEntry | undefined {
    return this._entries().find((e) => e.id === id && !e.deletedAt);
  }

  search(
    filter: EntryFilter,
    userId: string | null,
    isAdmin: boolean,
    scope: EntryScope = 'MINE',
  ): GameLibraryEntry[] {
    const showAll = isAdmin && scope === 'ALL';
    return this._entries().filter((entry) => {
      if (entry.deletedAt) return false;
      if (!showAll && entry.userId !== userId) return false;

      const game = this.gameService.getGame(entry.gameId);
      if (filter.title && game && !game.title.toLowerCase().includes(filter.title.toLowerCase())) {
        return false;
      }
      if (filter.statuses?.length && !filter.statuses.includes(entry.status)) return false;
      if (filter.dateFrom && entry.createdAt < filter.dateFrom) return false;
      if (filter.dateTo && entry.createdAt > filter.dateTo) return false;
      return true;
    });
  }

  createEntry(gameId: string, platformId: string, userId: string): GameLibraryEntry | undefined {
    const duplicate = this.findDuplicate(gameId, platformId, userId);
    if (duplicate) {
      this.operationErrorService.recordError(
        duplicate.id, 'Create entry', 'This game is already in your library on this platform.',
      );
      return undefined;
    }

    const now = new Date();
    const entry: GameLibraryEntry = {
      id: crypto.randomUUID(),
      userId,
      gameId,
      platformId,
      status: 'WISHLIST',
      playtimeMinutes: 0,
      rating: null,
      notes: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    this._entries.update((e) => [...e, entry]);
    return entry;
  }

  updateEntry(
    id: string,
    patch: Partial<Omit<GameLibraryEntry, 'id' | 'userId' | 'createdAt'>>,
  ): GameLibraryEntry | undefined {
    const entry = this.getEntryById(id);
    if (!entry) return undefined;

    const playtime = patch.playtimeMinutes ?? entry.playtimeMinutes;
    const status = patch.status ?? entry.status;
    let cause = '';
    let operation = 'Edit entry';

    if (playtime < 0) {
      cause = 'Playtime cannot be negative.';
    } else if (!Number.isInteger(playtime)) {
      cause = 'Playtime must be a whole number of minutes.';
    } else if (status === 'PLATINUM' && playtime < 60 * 60) {
      if (entry.status !== 'PLATINUM') {
        operation = 'Mark as platinum';
        cause = 'Playtime must be at least 60 h.';
      } else {
        cause = 'A platinum entry must keep at least 60 h of playtime.';
      }
    } else if (this.findDuplicate(patch.gameId ?? entry.gameId, patch.platformId ?? entry.platformId, entry.userId, id)) {
      cause = 'This game is already in your library on this platform.';
    }

    if (cause) {
      this.operationErrorService.recordError(id, operation, cause);
      return undefined;
    }

    let updated: GameLibraryEntry | undefined;
    this._entries.update((entries) =>
      entries.map((e) => {
        if (e.id === id) {
          updated = { ...e, ...patch, updatedAt: new Date() };
          return updated;
        }
        return e;
      }),
    );
    return updated;
  }

  updateStatus(id: string, status: GameLibraryEntry['status']): GameLibraryEntry | undefined {
    const entry = this.getEntryById(id);
    if (!entry || entry.status === status) return entry;
    return this.updateEntry(id, { status });
  }

  private findDuplicate(gameId: string, platformId: string, userId: string, exceptId?: string): GameLibraryEntry | undefined {
    return this._entries().find((entry) =>
      !entry.deletedAt && entry.id !== exceptId && entry.userId === userId &&
      entry.gameId === gameId && entry.platformId === platformId,
    );
  }

  softDeleteEntry(id: string): void {
    this._entries.update((entries) =>
      entries.map((e) =>
        e.id === id ? { ...e, deletedAt: new Date(), updatedAt: new Date() } : e,
      ),
    );
  }
}
