export interface CustomConnectorMeta {
  id: string;
  name: string;
  description: string;
  connectorType: "Webhook" | "MCP Server" | "REST API";
  endpointUrl: string;
  enabled: boolean;
  createdAt: string;
}

export interface AskFredConnectorPrefs {
  memoryEnabled: boolean;
  customConnectors: CustomConnectorMeta[];
}

export const ASKFRED_CONNECTOR_PREFS_KEY = "askfred_custom_connectors_json";
export const ASKFRED_MEMORY_PREF_KEY = "askfred_memory_enabled";

export function parseAskFredPrefs(
  meetingPrefs: Record<string, string | boolLike> | undefined,
): AskFredConnectorPrefs {
  const rawMemory = meetingPrefs?.[ASKFRED_MEMORY_PREF_KEY];
  const memoryEnabled = typeof rawMemory === "boolean" ? rawMemory : true;

  let customConnectors: CustomConnectorMeta[] = [];
  const rawCustom = meetingPrefs?.[ASKFRED_CONNECTOR_PREFS_KEY];
  if (typeof rawCustom === "string" && rawCustom.trim()) {
    try {
      const parsed = JSON.parse(rawCustom);
      if (Array.isArray(parsed)) {
        customConnectors = parsed.filter(
          (item): item is CustomConnectorMeta =>
            Boolean(item) && typeof item.id === "string" && typeof item.name === "string",
        );
      }
    } catch {
      customConnectors = [];
    }
  }

  return { memoryEnabled, customConnectors };
}

type boolLike = boolean | number | null;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
