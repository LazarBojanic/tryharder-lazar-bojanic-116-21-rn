import { OperationError } from '../models/operation-error.model';

export const MOCK_ERRORS: OperationError[] = [
  {
    id: 'err1',
    timestamp: new Date('2026-05-10T14:30:00'),
    gameEntryId: 'e1',
    operation: 'Edit entry',
    cause: 'Playtime cannot be negative.',
  },
  {
    id: 'err2',
    timestamp: new Date('2026-05-12T09:15:00'),
    gameEntryId: 'e2',
    operation: 'Mark as platinum',
    cause: 'Playtime must be at least 60 h.',
  },
  {
    id: 'err3',
    timestamp: new Date('2026-05-14T11:20:00'),
    gameEntryId: 'e3',
    operation: 'Mark as platinum',
    cause: 'Playtime must be at least 60 h.',
  },
  {
    id: 'err4',
    timestamp: new Date('2026-05-15T16:45:00'),
    gameEntryId: 'e4',
    operation: 'Edit entry',
    cause: 'Playtime must be a whole number of minutes.',
  },
  {
    id: 'err5',
    timestamp: new Date('2026-05-16T12:10:00'),
    gameEntryId: 'e5',
    operation: 'Edit entry',
    cause: 'Playtime cannot be negative.',
  },
  {
    id: 'err6',
    timestamp: new Date('2026-05-17T18:30:00'),
    gameEntryId: 'e6',
    operation: 'Create entry',
    cause: 'This game is already in your library on this platform.',
  },
  {
    id: 'err7',
    timestamp: new Date('2026-05-18T10:00:00'),
    gameEntryId: 'e3',
    operation: 'Create entry',
    cause: 'This game is already in your library on this platform.',
  },
];
