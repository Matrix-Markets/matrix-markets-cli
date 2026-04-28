# Matrix Markets CLI

Command-line interface for the [Matrix Markets](https://matrix.markets) trading platform. Trade perpetual futures on Hyperliquid L1 from your terminal.

## Installation

```bash
npm install -g matrix-markets-cli
```

## Setup

```bash
# Set your API credentials
matrix config set-key brx_your_api_key your_api_secret

# Set your default wallet address
matrix config set-address 0xYourWalletAddress

# Verify
matrix config show
```

## Usage

### Market Data

```bash
# All mid prices
matrix prices

# List all markets with leverage/decimals
matrix markets

# Order book (top 10 bids/asks)
matrix book BTC

# Candlestick data
matrix candles ETH 1h
matrix candles SOL 4h
```

### Trading

```bash
# Limit order
matrix order buy BTC 0.01 --price 76000
matrix order sell ETH 0.5 --price 1500 --type gtc

# Market order (IOC with 5% slippage)
matrix order buy BTC 0.01

# Reduce-only order
matrix order sell BTC 0.01 --price 80000 --reduce-only

# Cancel order
matrix cancel 123456 --coin BTC

# List open orders
matrix orders

# Set take-profit / stop-loss
matrix tpsl BTC 0.01 --long --tp 80000 --sl 72000

# Set leverage
matrix leverage BTC 10
matrix leverage ETH 20 --cross
```

### Account

```bash
# Balance & margin
matrix balance

# Open positions
matrix positions

# Recent trades
matrix fills

# Funding history
matrix funding
```

### Transfers

```bash
# Withdraw USDC to Arbitrum
matrix withdraw 1000.50 0xArbitrumAddress

# Transfer to another HL user
matrix transfer 500 0xRecipientAddress
```

### API Keys

```bash
# Create new API key
matrix keys create --label "Trading Bot" --scopes trade,read

# List keys
matrix keys list

# Delete key
matrix keys delete brx_abc123...
```

### Platform

```bash
# Platform statistics
matrix stats

# Trading leaderboard
matrix leaderboard

# Your points & tier
matrix points
```

## Configuration

Config is stored at `~/.matrix-markets/config.json` (mode 600).

```bash
matrix config set-key <apiKey> <apiSecret>   # API credentials
matrix config set-address <walletAddress>    # Default wallet
matrix config set-url <baseUrl>              # Custom API URL
matrix config show                           # Show config
matrix config clear                          # Reset everything
```

All authenticated commands accept `--address <addr>` to override the default wallet.

## Examples

```bash
# Quick setup + first trade
matrix config set-key brx_abc123 mysecret456
matrix config set-address 0x1234...abcd

# Check balance, then buy
matrix balance
matrix order buy BTC 0.01 --price 76000

# Monitor
matrix positions
matrix orders

# Set risk management
matrix tpsl BTC 0.01 --long --tp 80000 --sl 72000

# Check fills
matrix fills
```

## Requirements

- Node.js >= 18

## License

MIT
