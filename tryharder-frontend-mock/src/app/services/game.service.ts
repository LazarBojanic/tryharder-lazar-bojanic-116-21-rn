import { Injectable, signal } from '@angular/core';
import { Game } from '../models/game.model';
import { MOCK_GAMES } from '../mock-data/mock-games';

@Injectable({ providedIn: 'root' })
export class GameService {
  private _games = signal<Game[]>(MOCK_GAMES);

  get games() {
    return this._games.asReadonly();
  }

  getGame(id: string): Game | undefined {
    return this._games().find((g) => g.id === id);
  }

  addGame(game: Omit<Game, 'id'>): Game {
    const newGame: Game = {
      ...game,
      id: crypto.randomUUID(),
    };
    this._games.update((games) => [...games, newGame]);
    return newGame;
  }

  updateGame(id: string, patch: Partial<Game>): void {
    this._games.update((games) =>
      games.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    );
  }

  deleteGame(id: string): void {
    this._games.update((games) => games.filter((g) => g.id !== id));
  }
}
