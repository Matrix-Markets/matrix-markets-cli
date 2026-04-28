import { getClient, getAddress } from "../client";
import * as out from "../output";
import { parseFlags } from "../args";

export async function keysCommand(args: string[]) {
  const sub = args[0];

  switch (sub) {
    case "create": {
      const flags = parseFlags(args.slice(1));
      const client = getClient(true);
      const address = getAddress(flags["address"]);
      const label = flags["label"] || "CLI key";
      const scopes = (flags["scopes"] || "trade,read").split(",");

      const result = await client.createApiKey({
        walletAddress: address,
        label,
        scopes,
      });

      if (result.success) {
        out.success("API key created");
        out.kv("Key ID", result.keyId);
        out.kv("Secret", result.secret);
        out.kv("Label", result.label);
        out.kv("Scopes", result.scopes);
        out.warn("\nSave the secret now — it won't be shown again.");
      }
      console.log();
      break;
    }
    case "list": {
      const flags = parseFlags(args.slice(1));
      const client = getClient(true);
      const address = getAddress(flags["address"]);

      const result = await client.getApiKeys(address);
      if (result.keys.length === 0) {
        out.dim("No API keys.");
        return;
      }

      out.heading(`API Keys (${result.keys.length})`);
      out.table(
        ["Key ID", "Label", "Scopes", "Active", "Last Used"],
        result.keys.map((k) => [
          k.keyId.slice(0, 16) + "...",
          k.label,
          k.scopes,
          k.isActive ? "yes" : "no",
          k.lastUsedAt || "-",
        ]),
      );
      console.log();
      break;
    }
    case "delete": {
      const keyId = args[1];
      if (!keyId) {
        out.error("Usage: matrix keys delete <keyId> [--address <addr>]");
        process.exit(1);
      }
      const flags = parseFlags(args.slice(2));
      const client = getClient(true);
      const address = getAddress(flags["address"]);

      await client.deleteApiKey(keyId, address);
      out.success(`API key ${keyId} deleted.`);
      break;
    }
    default:
      out.error("Usage: matrix keys <create|list|delete>");
      console.log("\n  matrix keys create [--label <name>] [--scopes trade,read]");
      console.log("  matrix keys list");
      console.log("  matrix keys delete <keyId>");
      process.exit(1);
  }
}
