<div align="center">
  <img src="public/logo512.png" alt="Market Sentiment AI Logo" width="128" />
  <h1>📈 Market Sentiment AI</h1>
  <p><strong>A 100% Client-Side, Privacy-Preserving Financial Sentiment Engine</strong></p>
  
  <p>
    <img src="https://img.shields.io/badge/React-19.2-blue?style=flat-square&logo=react" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-8.0-646CFF?style=flat-square&logo=vite" alt="Vite" />
    <img src="https://img.shields.io/badge/WebGPU-Enabled-FF5722?style=flat-square" alt="WebGPU" />
    <img src="https://img.shields.io/badge/Privacy-First-34D399?style=flat-square" alt="Privacy" />
    <img src="https://img.shields.io/badge/PWA-Ready-4ADE80?style=flat-square" alt="PWA" />
  </p>
</div>

---

## 🌎 Overview

**Market Sentiment AI** is a cutting-edge web application that lets you instantly analyze global markets, cryptocurrencies, and trending stocks without compromising your data. 

Instead of sending your financial queries to an expensive, centralized backend server (like OpenAI or Anthropic), this application downloads a highly-compressed, advanced Artificial Intelligence model directly into your browser. Using **WebGPU**, it runs entirely on your local machine's hardware!

### 🧑‍💼 For Non-Technical Users
* **What does it do?** It reads the latest news, Reddit threads, and cryptocurrency trends to tell you if the internet is feeling optimistic (Bullish) or pessimistic (Bearish) about a certain stock or crypto coin.
* **Why is it cool?** Everything happens **on your computer**. When you ask the AI to analyze "Nvidia" or "Bitcoin," that question never leaves your device. No one is tracking your portfolio interests. It’s also completely free to run because you are using your own device's processing power!
* **App-Like Experience:** Once loaded, it works on both desktop and mobile as a standalone Progressive Web App (PWA).

### 👩‍💻 For Technical Users
* **Architecture:** A seamless React SPA styled with TailwindCSS and Framer Motion, utilizing `@mlc-ai/web-llm` to execute quantized Llama / Qwen inference directly in the browser via WebGPU.
* **Dynamic Quantization Selection:** The application automatically assesses the available VRAM/System Memory on the device and orchestrates the ideal LLM weight initialization (e.g., swapping a 3B model for a 1B or 0.5B model on mobile web browsers to prevent Out of Memory errors).
* **Concurrent Aggregation Pipeline:** Fetch operations execute in parallel across public data hubs (Reddit WSB, HackerNews, Google News RSS, CoinGecko Trending) and stream directly into the local LLM context window.

---

## ✨ Key Features

- **🌐 Live Social Fetching**: Instantly pulls context from the most active financial discussion boards.
- **🧠 Local LLM Inference**: Fully embedded Large Language Model inference. Zero backend required.
- **📱 PWA Certified**: Progressive Web App metadata and service workers successfully integrated for offline-caching and native mobile "Add to Homescreen" functionality.
- **🎨 Chromatic Aesthetics**: Sleek, glassmorphism-inspired UI with dynamic user-configurable themes and accent colors.
- **📱 Responsive Desktop Support**: Intelligent layout scaling gracefully uses screen estate up to `4xl` desktop monitors while maintaining pristine bounds.

---

## 🧩 Component Breakdown

To keep the application highly modular and maintainable, the interface is split into specialized React components.

| Component | Responsibility |
| :--- | :--- |
| **`App.jsx`** | The brain of the UI. Handles state management, routing between tabs, dark/light theme binding, global market analysis, and AI Engine lifecycle. |
| **`WelcomeScreen.jsx`** | Initial loading gatekeeper. Elegantly displays the application brand while initializing WebGPU and downloading model weights locally. |
| **`HomeView.jsx`** | The "Explore" landing dashboard. It offers the primary ticker search bar, an interactive 'Live Market Pulse' (BTC/ETH trackers), and Active Trading Signals. |
| **`ResultsView.jsx`** | Engages when a user searches a ticker. It displays the AI's final analysis, sentiment metrics (gauges/charts), and the raw news articles it sourced. |
| **`AnalysisTab.jsx`** | A dedicated view for broader, global macroeconomic insights generated continuously by the background model. |
| **`AIChat.jsx`** | A specialized UI granting direct, conversational access to the local LLM. Focuses deeply on querying Reddit clusters for niche community sentiment. |
| **`Settings.jsx`** | The Control Center. Allows users to switch between Light, Dark, and System Auto modes, and recolor the application's global accent tokens. |
| **`BottomNav.jsx`** | The main anchor navigation dock utilizing `framer-motion` for buttery smooth active-state animations. Fully responsive for both mobile viewing and desktop expansion. |

### 🛠 Utility Engine (`src/utils/`)
* **`engine.js`**: The WebLLM wrapper. Handles model selection logic based on `navigator.deviceMemory`, model setup, and generator streaming.
* **`fetcher.js`**: The `Promise.all` aggregator pulling data across Reddit, HN, and Google News through transparent CORS proxies.
* **`sentiment.js` / `storage.js`**: Regex parsing pipelines for LLM output, and `localforage` implementation to cache and chart historical sentiment locally.

---

## 🚀 Getting Started Locally

Because this project relies heavily on WebGPU, **you must use a contemporary browser** (like Chrome >113, Edge, or Safari Technology Preview with WebGPU enabled).

### 1. Requirements
- Node.js `v18+`
- A functional GPU (Integrated GPUs like Apple Silicon M1/M2 work flawlessly, as do dedicated NVIDIA/AMD setups).

### 2. Installation Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/market-sentiment-ai.git
   cd market-sentiment-ai
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the local development server:**
   *Note: WebGPU requires Secure Contexts (HTTPS/Localhost).*
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`. 

### 3. Production Build
Ready to deploy to static hosting (Vercel, Netlify, Github Pages)?
```bash
npm run build
```
This generates a highly optimized `dist/` folder. The application intelligently splits massive external LLM JS chunk binaries away from your main React app, ensuring layout rendering happens instantly. Use `npm run preview` to locally test the production bundle.

---

## 🛡 Disclaimer

*The sentiment analysis provided by Market Sentiment AI is for educational and entertainment purposes only. The application relies entirely on aggregating public social market sentiment and open-source generative AI modeling. It does not constitute financial advice. Always do your own research before trading stocks or cryptocurrencies.*

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
