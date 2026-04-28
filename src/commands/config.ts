import { loadConfig, saveConfig, getConfigPath } from "../config";
import * as out from "../output";

export async function configCommand(args: string[]) {
  const sub = args[0];

  switch (sub) {
    case "set-key": {
      const [, apiKey, apiSecret] = args;
      if (!apiKey || !apiSecret) {
        out.error("Usage: matrix config set-key <apiKey> <apiSecret>");
        process.exit(1);
      }
      const config = loadConfig();
      config.apiKey = apiKey;
      config.apiSecret = apiSecret;
      saveConfig(config);
      out.success(`API credentials saved to ${getConfigPath()}`);
      break;
    }
    case "set-address": {
      const [, address] = args;
      if (!address) {
        out.error("Usage: matrix config set-address <walletAddress>");
        process.exit(1);
      }
      const config = loadConfig();
      config.defaultAddress = address;
      saveConfig(config);
      out.success(`Default address set: ${address}`);
      break;
    }
    case "set-url": {
      const [, url] = args;
      if (!url) {
        out.error("Usage: matrix config set-url <baseUrl>");
        process.exit(1);
      }
      const config = loadConfig();
      config.baseUrl = url;
      saveConfig(config);
      out.success(`Base URL set: ${url}`);
      break;
    }
    case "show": {
      const config = loadConfig();
      out.heading("Configuration");
      out.kv("Config file", getConfigPath());
      out.kv("Base URL", config.baseUrl || "https://matrix.markets");
      out.kv("API Key", config.apiKey ? config.apiKey.slice(0, 12) + "..." : undefined);
      out.kv("API Secret", config.apiSecret ? "********" : undefined);
      out.kv("Default Address", config.defaultAddress);
      console.log();
      break;
    }
    case "clear": {
      saveConfig({});
      out.success("Configuration cleared.");
      break;
    }
    default:
      out.error(`Unknown config command: ${sub}`);
      console.log("\nUsage:");
      console.log("  matrix config set-key <apiKey> <apiSecret>");
      console.log("  matrix config set-address <walletAddress>");
      console.log("  matrix config set-url <baseUrl>");
      console.log("  matrix config show");
      console.log("  matrix config clear");
      process.exit(1);
  }
}
