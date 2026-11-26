import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  configureTable,
  resetTableConfig,
  resolveTableContract,
  resolveTableFetcher,
} from './config';
import { createContract } from './contract';

// The test setup configures the starter's backend; these specs start from nothing.
beforeEach(resetTableConfig);
afterEach(resetTableConfig);

describe('table config', () => {
  it('uses the starter contract when none is configured', () => {
    const page = resolveTableContract().fromResponse({ data: [1], meta: { totalItems: 1 } });

    expect(page.pagination.total).toBe(1);
  });

  it('asks for a fetcher with a message that says how to set one', () => {
    expect(() => resolveTableFetcher()).toThrow(/configureTable\(\{ fetcher \}\)/);
  });

  it('returns the configured contract and fetcher, and a call can still override them', () => {
    const contract = createContract({ response: { items: 'rows' } });
    const fetcher = async () => ({});
    const other = async () => ({});
    configureTable({ contract, fetcher });

    expect(resolveTableContract()).toBe(contract);
    expect(resolveTableFetcher()).toBe(fetcher);
    expect(resolveTableFetcher(other)).toBe(other);
  });

  it('merges partial calls', () => {
    const fetcher = async () => ({});
    const contract = createContract();
    configureTable({ fetcher });
    configureTable({ contract });

    expect(resolveTableFetcher()).toBe(fetcher);
    expect(resolveTableContract()).toBe(contract);
  });
});
