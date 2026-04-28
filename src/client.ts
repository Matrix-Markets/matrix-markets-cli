import { MatrixMarkets } from "matrix-markets-api";
import { loadConfig } from "./config";
import { error } from "./output";

let _client: MatrixMarkets | null = null;

export function getClient(requireAuth = false): MatrixMarkets {
  if (_client) return _client;

  const config = loadConfig();

  if (requireAuth && (!config.apiKey || !config.apiSecret)) {
    error("Not authenticated. Run: matrix config set-key <apiKey> <apiSecret>");
    process.exit(1);
  }

  _client = new MatrixMarkets({
    baseUrl: config.baseUrl,
    apiKey: config.apiKey,
    apiSecret: config.apiSecret,
  });

  return _client;
}

export function getAddress(flagAddress?: string): string {
  if (flagAddress) return flagAddress;
  const config = loadConfig();
  if (config.defaultAddress) return config.defaultAddress;
  error("No address provided. Use --address or set default: matrix config set-address <addr>");
  process.exit(1);
}
