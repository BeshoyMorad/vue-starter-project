import type { DocSection } from '@/modules/doc/shared/types';
import { API_CONTRACT_ERROR_SECTIONS } from './apiError';

export const API_CONTRACT_DOC = {
  title: 'API Contract',
  description:
    'The API contract is the set of response shapes the frontend agrees on with the backend. It is declared once, as plain exported types, in src/types/api.ts. Services, mutations, tables and error handling all depend on it, so start here before you build any feature and change it carefully.',
} as const;

const GLOBAL_D_CODE = `// src/types/api.ts  (plain exports: import what you use)
// import type { ApiResponse, OffsetPaginatedResponse } from '@/types/api';

// Every successful response: { message, data }
export interface ApiResponse<T = unknown> {
  message: string;
  data: T;
}

// Every failed response
export interface ApiErrorResponse {
  message: string;
  error?: string;
  statusCode: number;
  errors?: Record<string, string | string[]>; // field -> message(s)
}

// Offset pagination (page / limit)
export interface Meta {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}
export interface OffsetPaginatedResponse<T = unknown> { data: T[]; meta: Meta }

// Cursor pagination (cursor / limit)
export interface CursorMeta {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  nextCursor: string | null;
  previousCursor: string | null;
  limit: number;
}
export interface CursorPaginatedResponse<T = unknown> { data: T[]; meta: CursorMeta }`;

const SHAPES_JSON_CODE = `// GET /users  -> OffsetPaginatedResponse<User>
{ "data": [ { "id": 1, "name": "Sara" } ],
  "meta": { "currentPage": 1, "itemsPerPage": 10, "totalItems": 42,
            "totalPages": 5, "hasPreviousPage": false, "hasNextPage": true } }

// POST /users  -> ApiResponse<User>
{ "message": "User created successfully", "data": { "id": 2, "name": "Omar" } }

// 422 -> ApiErrorResponse
{ "message": "Validation failed", "statusCode": 422,
  "errors": { "email": "Email already taken", "wallets.0.address": ["Invalid address"] } }`;

const USAGE_CODE = `// 1) Service: the contract types the payload
const response = await api.get<ApiResponse<User>>(apiRoute('users.detail', { id }));
return response.data;                     // ApiResponse<User>

// 2) Mutation: success type + error type + variables
useMutation<ApiResponse<User>, unknown, CreateUserPayload>({ ... });

// 3) Table: the contract reads the rows and pagination; Table gets complete pagination
const { data, pagination } = useDataTable<User>({ queryKey, endpoint });
const total = pagination.value?.total; // undefined when the backend does not send it

// 4) Errors: ApiErrorResponse is read only in src/utils/apiError.ts
getApiErrorMessage(err); // reads response.data.message`;

const DEPENDENTS_ITEMS = [
  {
    name: 'src/lib/table/contract.ts',
    description:
      'The only reader of list responses: where the rows and the pagination facts live, and the query param names. Its defaults are the { data, meta } shape below; another backend passes a mapping to createContract in main.ts.',
  },
  {
    name: 'src/lib/api/table.ts',
    description:
      'fetchTableData returns the raw body typed by the caller (OffsetPaginatedResponse or CursorPaginatedResponse).',
  },
  {
    name: 'src/lib/api/upload.ts',
    description:
      'The starter uploader: reads response.data.data for the presigned urls and the media id. Replace it with your own FileUploader for another storage backend.',
  },
  {
    name: 'src/utils/apiError.ts',
    description:
      'The only reader of ApiErrorResponse (message, errors). Every form error goes through it.',
  },
  {
    name: 'src/components/data-table/Table.vue',
    description:
      'Takes complete pagination from useDataTable. It never reads the response, so it does not change with the backend.',
  },
  {
    name: 'modules/*/services and mutations',
    description: 'Use ApiResponse<T> for return types and data.message for success toasts.',
  },
] as const;

const EDIT_STEPS_CODE = `1. Edit the interface in src/types/api.ts
2. Run   pnpm type-check     -> every broken usage is listed by TypeScript
3. Search the readers of the changed field:
   grep -rn "\\.meta\\|\\.data\\.data\\|\\.message\\|\\.errors" src --include=*.ts --include=*.vue
4. Fix the shared readers first (apiError, useUploadImage), then the module services.
   List responses are read only by the table contract: change its mapping in main.ts
5. Update the mock handlers in tests/ (MSW) and the doc mocks in modules/doc
6. Run   pnpm type-check && pnpm test:unit --run <spec>`;

const EDIT_EXAMPLE_CODE = `// Example: the backend sends { items, pagination: { page, pages } } and wants per_page.

// main.ts: describe it once; useDataTable, useDataInfiniteScroll, Table and every page keep working
configureTable({
  fetcher: fetchTableData,
  contract: createContract({
    request: { limit: 'per_page' },
    response: { items: 'items', page: 'pagination.page', totalPages: 'pagination.pages' },
  }),
});`;

const CONTRACT_STEPS_CODE = `// Checklist when you start a new project or a new backend
[ ] Success envelope?        -> ApiResponse<T>
[ ] Error envelope?          -> ApiErrorResponse (message, statusCode, errors)
[ ] Field error format?      -> errors: { field: 'msg' | ['msg'] } (nested + indexed OK)
[ ] Lists: rows, pagination? -> createContract({ response }) in main.ts (map what it sends)
[ ] Query params names?      -> createContract({ request }): page, limit, search, sortKey,
                                order, filters[x] by default
[ ] Auth error codes?        -> 401 / 403 / 419 / 500 handled in src/lib/api/client.ts`;

export const API_CONTRACT_SECTIONS: readonly DocSection[] = [
  {
    title: 'Where the contract lives',
    description:
      'src/types/api.ts exports ApiResponse, ApiErrorResponse, Meta, CursorMeta, OffsetPaginatedResponse and CursorPaginatedResponse. They are not globals: import the ones you use with import type. Module-only types (User, Asset) do not belong here: put them in modules/<feature>/types.ts.',
    header: 'api.ts',
    code: GLOBAL_D_CODE,
  },
  {
    title: 'The agreed response shapes',
    description:
      'These are the three payloads the whole frontend expects. If the backend sends something else, change the contract (and its readers) rather than casting in a component.',
    header: 'JSON',
    code: SHAPES_JSON_CODE,
  },
  {
    title: 'Start with the contract',
    description:
      'Before building a feature, confirm the backend follows the contract. This is the first step of the add-endpoint and new-feature skills.',
    code: CONTRACT_STEPS_CODE,
    header: 'checklist',
  },
  {
    title: 'How the contract is used',
    description:
      'Use ApiResponse<T> for single results and the paginated types for lists. Never redeclare the envelope inside a module.',
    code: USAGE_CODE,
    header: 'usage',
  },
  {
    title: 'Every file that depends on the contract',
    description:
      'When you edit src/types/api.ts, review this list. TypeScript catches most breaks, but not the ones that read from an untyped body.',
    items: DEPENDENTS_ITEMS,
  },
  {
    title: 'How to edit the contract safely',
    description:
      'Change the type first and let the compiler guide you. Keep the translation from backend to frontend shape in one place (fetchTableData for lists, apiError for errors) instead of spreading it over pages.',
    codeArr: [
      { header: 'steps', code: EDIT_STEPS_CODE },
      { header: 'example', code: EDIT_EXAMPLE_CODE },
    ],
  },
  ...API_CONTRACT_ERROR_SECTIONS,
];
