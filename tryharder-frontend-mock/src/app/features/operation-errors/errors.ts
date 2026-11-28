import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { OperationErrorService } from '../../services/operation-error.service';
import { GameLibraryService } from '../../services/game-library.service';
import { GameService } from '../../services/game.service';
import { PlatformService } from '../../services/platform.service';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-operation-errors',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatTableModule, MatChipsModule],
  template: `
    <div class="flex flex-col gap-6">
      <div class="flex flex-col gap-1">
        <h2 class="text-2xl font-bold text-gray-800">Operation Error History</h2>
        <p class="text-sm text-gray-500">Sample errors and failed operations from this session</p>
      </div>

      <mat-card>
        <mat-card-content class="!p-0">
          <table mat-table [dataSource]="errors()" class="w-full">
            <ng-container matColumnDef="timestamp">
              <th mat-header-cell *matHeaderCellDef>Date</th>
              <td mat-cell *matCellDef="let err" class="font-mono text-xs text-gray-700">
                {{ err.timestamp | date: 'medium' }}
              </td>
            </ng-container>

            <ng-container matColumnDef="user">
              <th mat-header-cell *matHeaderCellDef>User</th>
              <td mat-cell *matCellDef="let err" class="text-gray-700">
                {{ err.ownerName }}
                <span class="block text-xs text-gray-500">{{ err.ownerEmail }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="gameEntryId">
              <th mat-header-cell *matHeaderCellDef>Game Entry</th>
              <td mat-cell *matCellDef="let err" class="font-medium text-gray-900">
                {{ err.gameTitle }} @if (err.platformName) { ({{ err.platformName }}) }
                <span class="block text-xs text-gray-500">Entry ID: {{ err.gameEntryId }}</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="operation">
              <th mat-header-cell *matHeaderCellDef>Operation</th>
              <td mat-cell *matCellDef="let err">
                <mat-chip-set>
                  <mat-chip highlighted>
                    {{ err.operation }}
                  </mat-chip>
                </mat-chip-set>
              </td>
            </ng-container>

            <ng-container matColumnDef="cause">
              <th mat-header-cell *matHeaderCellDef>Cause</th>
              <td mat-cell *matCellDef="let err" class="text-gray-600">
                {{ err.cause }}
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
            <tr class="mat-row" *matNoDataRow>
              <td class="mat-cell px-4 py-8 text-center text-gray-500" colspan="5">
                No errors recorded.
              </td>
            </tr>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `,
})
export class OperationErrorsComponent {
  private errorService = inject(OperationErrorService);
  private library = inject(GameLibraryService);
  private gameService = inject(GameService);
  private platformService = inject(PlatformService);
  private userService = inject(UserService);
  private auth = inject(AuthService);

  readonly displayedColumns: string[] = ['timestamp', 'user', 'gameEntryId', 'operation', 'cause'];

  errors = computed(() => {
    const user = this.auth.currentUser();
    const isAdmin = user?.role === 'ADMIN';
    const entries = this.library.entries();
    const entryUsers = new Map(entries.map((entry) => [entry.id, entry.userId]));

    return this.errorService.getErrorsFor(user?.id ?? null, isAdmin, entryUsers).map((error) => {
      const entry = entries.find((item) => item.id === error.gameEntryId);
      const owner = this.userService.users().find((item) => item.id === entry?.userId);
      return {
        ...error,
        ownerName: owner ? `${owner.firstName} ${owner.lastName}` : entry?.userId ?? 'Unknown user',
        ownerEmail: owner?.email ?? '',
        gameTitle: entry ? this.gameService.getGame(entry.gameId)?.title ?? entry.gameId : 'Unknown entry',
        platformName: entry ? this.platformService.getPlatform(entry.platformId)?.name ?? entry.platformId : '',
      };
    });
  });
}
