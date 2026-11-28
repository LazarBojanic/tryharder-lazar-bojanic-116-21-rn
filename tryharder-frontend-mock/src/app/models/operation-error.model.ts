export interface OperationError {
  id: string;
  timestamp: Date;
  gameEntryId: string;
  operation: string;
  cause: string;
}
