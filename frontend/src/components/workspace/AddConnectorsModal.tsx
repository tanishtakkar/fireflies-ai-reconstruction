"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Layers, Plug, Plus, Search, Trash2, X } from "lucide-react";
import { useBackendSettings, useUpdateBackendSettings } from "@/hooks/useMeetingsApi";
import {
  ASKFRED_CONNECTOR_PREFS_KEY,
  parseAskFredPrefs,
  type CustomConnectorMeta,
} from "@/lib/askfred-connectors";
import { INTEGRATIONS_CATALOG } from "@/lib/integrations-catalog";
import { IntegrationIcon } from "./IntegrationIcon";
import { useWorkspace } from "./WorkspaceProvider";

export function AddConnectorsModal() {
  const {
    state,
    toggleIntegration,
    addConnectorsModalOpen,
    setAddConnectorsModalOpen,
  } = useWorkspace();

  const backendSettingsQuery = useBackendSettings();
  const updateBackendSettings = useUpdateBackendSettings();

  const [tab, setTab] = useState<"all" | "connected">("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [customView, setCustomView] = useState(false);

  // Custom Connector form fields
  const [customName, setCustomName] = useState("");
  const [customDesc, setCustomDesc] = useState("");
  const [customType, setCustomType] = useState<CustomConnectorMeta["connectorType"]>("Webhook");
  const [customEndpoint, setCustomEndpoint] = useState("");
  const [customError, setCustomError] = useState<string | null>(null);

  useEffect(() => {
    if (!addConnectorsModalOpen) {
      setCustomView(false);
      setSearch("");
      setSearchOpen(false);
      setCustomError(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAddConnectorsModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [addConnectorsModalOpen, setAddConnectorsModalOpen]);

  if (!addConnectorsModalOpen) return null;

  const connectedSlugs =
    backendSettingsQuery.data?.connected_integrations ?? state.connectedIntegrations;
  const { customConnectors } = parseAskFredPrefs(backendSettingsQuery.data?.meeting_prefs);

  const persistToggle = (slug: string) => {
    toggleIntegration(slug);
    const current = backendSettingsQuery.data;
    if (!current) return;
    const currentList = current.connected_integrations ?? [];
    const exists = currentList.includes(slug);
    const nextConnected = exists
      ? currentList.filter((s) => s !== slug)
      : [...currentList, slug];
    updateBackendSettings.mutate({
      expected_version: current.version,
      connected_integrations: nextConnected,
    });
  };

  const persistCustomConnectors = (nextList: CustomConnectorMeta[]) => {
    const current = backendSettingsQuery.data;
    if (!current) return;
    updateBackendSettings.mutate({
      expected_version: current.version,
      meeting_prefs: {
        ...current.meeting_prefs,
        [ASKFRED_CONNECTOR_PREFS_KEY]: JSON.stringify(nextList),
      },
    });
  };

  const handleSaveCustom = (e: FormEvent) => {
    e.preventDefault();
    setCustomError(null);
    const trimmedName = customName.trim();
    if (!trimmedName) {
      setCustomError("Connector name is required.");
      return;
    }
    const newItem: CustomConnectorMeta = {
      id: `custom-${Date.now()}`,
      name: trimmedName,
      description:
        customDesc.trim() || "Saved custom connector metadata (demo configuration).",
      connectorType: customType,
      endpointUrl: customEndpoint.trim(),
      enabled: true,
      createdAt: new Date().toISOString(),
    };
    persistCustomConnectors([newItem, ...customConnectors]);
    setCustomName("");
    setCustomDesc("");
    setCustomEndpoint("");
    setCustomView(false);
  };

  const q = search.trim().toLowerCase();
  const catalogItems = INTEGRATIONS_CATALOG.filter((item) => {
    const isConn = connectedSlugs.includes(item.slug);
    if (tab === "connected" && !isConn) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.tagline.toLowerCase().includes(q)
    );
  });

  const filteredCustom = customConnectors.filter((c) => {
    if (tab === "connected" && !c.enabled) return false;
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.connectorType.toLowerCase().includes(q)
    );
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-connectors-title"
      onClick={() => setAddConnectorsModalOpen(false)}
    >
      <div
        className="flex max-h-[82vh] w-full max-w-[680px] flex-col overflow-hidden rounded-[16px] border border-[#26262A] bg-[#141416] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-[#222226] px-6 py-4">
          <div className="flex items-center gap-2.5">
            {customView && (
              <button
                type="button"
                onClick={() => setCustomView(false)}
                aria-label="Back to connectors"
                className="rounded-md p-1 text-[#8E8E98] hover:bg-white/[0.06] hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2
              id="add-connectors-title"
              className="text-[15.5px] font-semibold text-[#F2F2F2]"
            >
              {customView ? "New Custom Connector" : "Add Connectors"}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setAddConnectorsModalOpen(false)}
            aria-label="Close Add Connectors modal"
            className="rounded-lg p-1 text-[#8E8E98] transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {customView ? (
          /* Custom Connector Configuration Form */
          <form onSubmit={handleSaveCustom} className="space-y-4 overflow-y-auto p-6">
            <div className="rounded-[10px] border border-amber-500/25 bg-amber-500/[0.07] px-3.5 py-2.5 text-[12px] text-amber-200/90">
              Saved custom connectors store configuration metadata in SQLite as demo connectors.
              External OAuth and remote webhook execution are not performed.
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#D4D4DC]">
                Connector name
              </label>
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g. Internal CRM Sync"
                className="mt-1.5 w-full rounded-[10px] border border-[#2A2A2E] bg-[#0E0E10] px-3.5 py-2 text-[13px] text-[#F2F2F2] placeholder-[#6B6B73] focus:border-[#7045EA] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#D4D4DC]">
                Description
              </label>
              <input
                type="text"
                value={customDesc}
                onChange={(e) => setCustomDesc(e.target.value)}
                placeholder="Describe what meeting insights this connector receives"
                className="mt-1.5 w-full rounded-[10px] border border-[#2A2A2E] bg-[#0E0E10] px-3.5 py-2 text-[13px] text-[#F2F2F2] placeholder-[#6B6B73] focus:border-[#7045EA] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[12px] font-medium text-[#D4D4DC]">
                  Connector type
                </label>
                <select
                  aria-label="Connector type"
                  value={customType}
                  onChange={(e) =>
                    setCustomType(e.target.value as CustomConnectorMeta["connectorType"])
                  }
                  className="mt-1.5 w-full rounded-[10px] border border-[#2A2A2E] bg-[#0E0E10] px-3 py-2 text-[13px] text-[#F2F2F2] focus:border-[#7045EA] focus:outline-none"
                >
                  <option value="Webhook">Webhook</option>
                  <option value="MCP Server">MCP Server</option>
                  <option value="REST API">REST API</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#D4D4DC]">
                  Endpoint URL (optional metadata)
                </label>
                <input
                  type="url"
                  value={customEndpoint}
                  onChange={(e) => setCustomEndpoint(e.target.value)}
                  placeholder="https://example.internal/hook"
                  className="mt-1.5 w-full rounded-[10px] border border-[#2A2A2E] bg-[#0E0E10] px-3.5 py-2 text-[13px] text-[#F2F2F2] placeholder-[#6B6B73] focus:border-[#7045EA] focus:outline-none"
                />
              </div>
            </div>

            {customError && (
              <div className="rounded-[9px] border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-[12px] text-rose-200">
                {customError}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCustomView(false)}
                className="rounded-[9px] border border-[#2A2A2E] px-4 py-2 text-[12.5px] text-[#D4D4DC] hover:bg-white/[0.05]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateBackendSettings.isPending}
                className="rounded-[9px] bg-[#7045EA] px-4 py-2 text-[12.5px] font-medium text-white hover:bg-[#5F35D8] disabled:opacity-50"
              >
                Save Demo Connector
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* Toolbar: All | Connected (left) and + Custom Connector + Search (right) */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 px-6 pt-4 pb-3">
              <div className="flex items-center gap-1 rounded-[9px] bg-[#0E0E10] p-1 border border-[#222226]">
                <button
                  type="button"
                  onClick={() => setTab("all")}
                  className={`rounded-[7px] px-3 py-1 text-[12.5px] font-medium transition-colors ${
                    tab === "all"
                      ? "bg-[#25252A] text-white"
                      : "text-[#8E8E98] hover:text-[#E5E5EC]"
                  }`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => setTab("connected")}
                  className={`rounded-[7px] px-3 py-1 text-[12.5px] font-medium transition-colors ${
                    tab === "connected"
                      ? "bg-[#25252A] text-white"
                      : "text-[#8E8E98] hover:text-[#E5E5EC]"
                  }`}
                >
                  Connected
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCustomView(true)}
                  className="inline-flex items-center gap-1.5 rounded-[9px] border border-[#2A2A2E] bg-[#1A1A1E] px-3 py-1.5 text-[12.5px] font-medium text-[#E5E5EC] transition-colors hover:border-[#3A3A40] hover:bg-[#222228] hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Custom Connector</span>
                </button>

                {searchOpen ? (
                  <div className="flex items-center gap-1.5 rounded-[9px] border border-[#7045EA]/60 bg-[#0E0E10] px-2.5 py-1.5">
                    <Search className="h-3.5 w-3.5 text-[#808088]" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search connectors..."
                      aria-label="Search connectors"
                      autoFocus
                      className="w-36 bg-transparent text-[12.5px] text-[#F2F2F2] placeholder-[#6B6B73] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setSearchOpen(false);
                      }}
                      aria-label="Clear connector search"
                      className="text-[#808088] hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSearchOpen(true)}
                    aria-label="Open connector search"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[9px] border border-[#2A2A2E] bg-[#1A1A1E] text-[#A0A0A8] transition-colors hover:border-[#3A3A40] hover:text-white"
                  >
                    <Search className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable Two-Column Connector Grid */}
            <div className="flex-1 overflow-y-auto px-6 pb-6 pt-1">
              {catalogItems.length === 0 && filteredCustom.length === 0 ? (
                <div className="flex flex-col items-center py-12 text-center">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#242428] bg-[#1A1A1E] text-[#8E8E98]">
                    <Layers className="h-5 w-5" />
                  </span>
                  <p className="mt-3 text-[13px] font-medium text-[#E5E5EC]">
                    {tab === "connected"
                      ? "No demo connectors enabled yet"
                      : "No connectors match your search"}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setTab("all");
                      setSearch("");
                    }}
                    className="mt-3 rounded-lg bg-[#7045EA] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#5F35D8]"
                  >
                    Show All Connectors
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Saved Custom Demo Connectors */}
                  {filteredCustom.map((custom) => (
                    <div
                      key={custom.id}
                      className="flex flex-col justify-between rounded-[12px] border border-[#242428] bg-[#19191C] p-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#2D2D34] bg-[#222228] text-violet-300">
                            <Plug className="h-4 w-4" />
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                              Saved Config (Demo)
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                persistCustomConnectors(
                                  customConnectors.filter((c) => c.id !== custom.id),
                                )
                              }
                              aria-label={`Remove custom connector ${custom.name}`}
                              className="rounded p-1 text-[#7A7A84] hover:bg-rose-500/10 hover:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="mt-3 text-[13.5px] font-medium text-[#F2F2F2]">
                          {custom.name}
                        </div>
                        <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#9A9AA4]">
                          {custom.description}
                        </p>
                      </div>
                      <div className="mt-3 text-[10.5px] text-[#70707A]">
                        {custom.connectorType}
                        {custom.endpointUrl ? ` · ${custom.endpointUrl}` : ""}
                      </div>
                    </div>
                  ))}

                  {/* Built-in Catalog Connectors */}
                  {catalogItems.map((item) => {
                    const isConn = connectedSlugs.includes(item.slug);
                    return (
                      <div
                        key={item.slug}
                        className="flex flex-col justify-between rounded-[12px] border border-[#242428] bg-[#19191C] p-4 transition-colors hover:border-[#32323A] hover:bg-[#1E1E22]"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#2A2A30] bg-[#222226]">
                              <IntegrationIcon slug={item.slug} className="h-4 w-4" />
                            </span>
                            <button
                              type="button"
                              onClick={() => persistToggle(item.slug)}
                              className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium transition-colors ${
                                isConn
                                  ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
                                  : "border border-[#2E2E36] bg-white/[0.04] text-[#B4B4BE] hover:border-[#7045EA]/50 hover:bg-[#1D1734] hover:text-white"
                              }`}
                            >
                              {isConn ? "Connected (Demo)" : "Connect"}
                            </button>
                          </div>
                          <div className="mt-3 text-[13.5px] font-medium text-[#F2F2F2]">
                            {item.name}
                          </div>
                          <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#9A9AA4]">
                            {item.description}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between text-[11px]">
                          <span className="text-[#70707A]">{item.category} · Demo</span>
                          <Link
                            href={`/integrations/${item.slug}`}
                            onClick={() => setAddConnectorsModalOpen(false)}
                            className="font-medium text-[#9B7EF5] hover:text-white"
                          >
                            Configure
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
