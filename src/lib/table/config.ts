import { createContract } from './contract';
import type { TableContract, TableFetcher } from './types';

// Which backend the tables talk to is a property of the project, not of each table. Set the
// fetcher (the HTTP client) once at startup, plus a contract if the backend is not the starter's
// shape (see `createContract`). Any table can still pass its own `contract` or `fetcher`.

export interface TableConfig {
  contract: TableContract;
  fetcher: TableFetcher;
}

let config: Partial<TableConfig> = {};

/** Sets the default fetcher and/or contract for every table. Call it once, before the first table. */
export function configureTable(next: Partial<TableConfig>): void {
  config = { ...config, ...next };
}

export function resetTableConfig(): void {
  config = {};
}

export function resolveTableContract(contract?: TableContract): TableContract {
  return contract ?? config.contract ?? createContract();
}

export function resolveTableFetcher(fetcher?: TableFetcher): TableFetcher {
  const resolved = fetcher ?? config.fetcher;
  if (!resolved) {
    throw new Error(
      '[table] No table fetcher. Call configureTable({ fetcher }) once at startup, or pass it to the composable.'
    );
  }
  return resolved;
}
