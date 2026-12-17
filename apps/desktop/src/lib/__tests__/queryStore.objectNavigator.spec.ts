import { createPinia, setActivePinia } from "pinia";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useQueryStore } from "@/stores/queryStore";

vi.mock("@/i18n", () => ({ default: { global: { t: (key: string) => key, locale: { value: "en-US" } } } }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("localStorage", { getItem: vi.fn(() => null), setItem: vi.fn(), removeItem: vi.fn() });
  setActivePinia(createPinia());
});

describe("object navigator tab", () => {
  it("opens as an ordinary closable tab instead of a pinned one", () => {
    const store = useQueryStore();

    const id = store.openObjectNavigator("pg-1", "app", "tables", "public");

    const tab = store.tabs.find((candidate) => candidate.id === id);
    expect(tab?.objectBrowser?.navigator).toBe(true);
    expect(tab?.pinned).toBeFalsy();

    store.closeTab(id);
    expect(store.tabs.some((candidate) => candidate.id === id)).toBe(false);
  });

  it("reuses one navigator tab across sidebar scopes", () => {
    const store = useQueryStore();
    const id = store.openObjectNavigator("pg-1", "app", "tables", "public");

    expect(store.openObjectNavigator("pg-2", "analytics", "views")).toBe(id);

    const tab = store.tabs.find((candidate) => candidate.id === id);
    expect(tab?.connectionId).toBe("pg-2");
    expect(tab?.database).toBe("analytics");
    expect(tab?.objectBrowser?.filter).toBe("views");
    expect(store.tabs.filter((candidate) => candidate.objectBrowser?.navigator)).toHaveLength(1);
  });

  it("keeps ordinary object browser tabs apart from the navigator", () => {
    const store = useQueryStore();
    const navigatorId = store.openObjectNavigator("pg-1", "app", "tables", "public");

    const ordinaryId = store.openObjectBrowser("pg-1", "app", "public");

    expect(ordinaryId).not.toBe(navigatorId);
    store.closeTab(ordinaryId);
    expect(store.tabs.some((candidate) => candidate.id === navigatorId)).toBe(true);
    expect(store.tabs.some((candidate) => candidate.id === ordinaryId)).toBe(false);
  });
});
