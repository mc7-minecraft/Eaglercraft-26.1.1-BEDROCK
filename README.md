# Eaglercraft 26.1.1 BEDROCK

A web-based Bedrock-style Eaglercraft client built to run directly in modern browsers using JavaScript, WebAssembly/Rust (`cargo.toml`), and EPK asset bundles.

🌐 **Live Demo:** [mc7-minecraft.github.io/Eaglercraft-26.1.1-BEDROCK/](https://github.io)

---

## ✨ Features

- **Browser-Based Gameplay:** Play directly in your web browser with no external launcher required via `index.html`.
- **Custom Asset Packaging:** Uses `.epk` bundles (`assets.epk` and `mc.epk`) for game resources and textures.
- **Bedrock-Inspired Interface:** Includes Bedrock-style menus such as Play, Settings, and Marketplace navigation.
- **Hybrid Runtime Architecture:** Combines JavaScript (`main.js`, `classes.js`) with Rust/WebAssembly configuration (`cargo.toml`).

---

## 📁 Repository Structure

```text
Eaglercraft-26.1.1-BEDROCK/
├── index.html      # Main browser entry point
├── main.js         # Core client initialization and runtime logic
├── classes.js      # Compiled game classes and client modules
├── assets.epk      # Packaged UI, sound, and texture assets
├── mc.epk          # Core game data and resource bundle
├── cargo.toml      # Rust / WebAssembly build manifest
├── LICENSE         # MIT License
└── README.md       # Project documentation
```

---

## 🚀 Getting Started

### Play Online
1. Visit the hosted GitHub Pages build: **[mc7-minecraft.github.io/Eaglercraft-26.1.1-BEDROCK/](https://github.io)**
2. Wait for `assets.epk` and `mc.epk` to finish loading in your browser.
3. Click **Play** to launch the client.

### Run Locally
Because browsers block loading `.epk` and WebAssembly files over `file://`, serve the repository using a local HTTP server:

```bash
# 1. Clone the repository
git clone https://github.com
cd Eaglercraft-26.1.1-BEDROCK

# 2. Start a local web server (Python 3 example)
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

---

## ⚠️ Disclaimer

- This is an unofficial community/experimental project and is **not** affiliated with Mojang Studios, Microsoft, or official Minecraft: Bedrock Edition servers.
- Standard Eaglercraft builds use WebSocket connections rather than native Bedrock RakNet networking, so direct connections to official Bedrock featured servers (such as The Hive) are not supported without a compatible proxy.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.
