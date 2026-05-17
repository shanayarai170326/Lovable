import type { AppState } from "@/lib/store";

const STORAGE_KEY = "shopspot-state-v1";

export type DataBackend = "localStorage" | "database";

export interface DataRepository {
  readonly backend: DataBackend;
  load(seed: AppState): Promise<AppState>;
  save(state: AppState): Promise<void>;
  clear(): Promise<void>;
}

function hasValidShape(value: unknown): value is AppState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AppState>;
  return Array.isArray(candidate.shops) && Array.isArray(candidate.offers);
}

const localStorageRepository: DataRepository = {
  backend: "localStorage",
  async load(seed) {
    if (typeof window === "undefined") return seed;

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return seed;

      const parsed = JSON.parse(raw);
      return hasValidShape(parsed) ? parsed : seed;
    } catch {
      return seed;
    }
  },
  async save(state) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },
  async clear() {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(STORAGE_KEY);
  },
};

let warnedAboutDatabaseBackend = false;

const databaseRepository: DataRepository = {
  backend: "database",
  async load(seed) {
    warnDatabaseBackendNotConfigured();
    return seed;
  },
  async save() {
    warnDatabaseBackendNotConfigured();
  },
  async clear() {
    warnDatabaseBackendNotConfigured();
  },
};

function warnDatabaseBackendNotConfigured() {
  if (warnedAboutDatabaseBackend) return;
  warnedAboutDatabaseBackend = true;
  console.warn(
    "VITE_DATA_BACKEND=database is reserved for a future database-backed repository. " +
      "Implement the database adapter in src/lib/dataRepository.ts before enabling it in production.",
  );
}

export function createDataRepository(): DataRepository {
  const backend = import.meta.env.VITE_DATA_BACKEND;

  if (backend === "database") {
    return databaseRepository;
  }

  return localStorageRepository;
}
