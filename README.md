# Mission Control: ISS & Intelligence Dashboard

A high-fidelity, real-time dashboard for tracking the International Space Station (ISS) and monitoring global news intelligence, powered by AI.

## 🚀 Features

### 📡 ISS Live Tracking
- **Real-time Map**: Interactive Leaflet.js map with custom ISS marker.
- **Trajectory**: Visual path showing the last 15 recorded positions.
- **Speed Calculation**: Real-time speed estimation using the Haversine formula (km/h).
- **Reverse Geocoding**: Displays the nearest city or identifies if the ISS is over an ocean.
- **Astronauts**: Live list of people currently in space.

### 📰 News Intelligence
- **Global Feed**: Latest articles from Science and Technology sectors.
- **Advanced Controls**: Search, sort by date/source, and manual refresh.
- **Persistence**: 15-minute intelligent caching in `localStorage`.
- **Responsive UI**: Glassmorphic cards with skeleton loading states.

### 🤖 Mission Control AI (Chatbot)
- **Context-Aware**: Only answers questions based on the current dashboard data (ISS telemetry and news).
- **Mistral Powered**: Uses `mistralai/Mistral-7B-Instruct-v0.2` via Hugging Face.
- **Persistence**: Stores chat history for seamless continuity.

### 📊 Data Visualization
- **ISS Speed Trend**: Line chart showing velocity changes over time.
- **News Distribution**: Pie chart visualizing the diversity of news sources.

## 🛠️ Setup Instructions

### 1. Prerequisites
- Node.js (v18+)
- npm

### 2. Installation
```bash
# Install dependencies
npm install
```

### 3. Environment Variables
Create a `.env` file in the root directory and add your API keys:
```env
VITE_NEWS_API_KEY=your_news_api_key_here
VITE_AI_TOKEN=your_huggingface_token_here
```
> [!TIP]
> - Get News API Key: [newsapi.org](https://newsapi.org/)
> - Get HF Token: [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)

### 4. Run Locally
```bash
npm run dev
```

## 🌍 Deployment (Vercel)

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```
2. **Login**:
   ```bash
   vercel login
   ```
3. **Deploy**:
   ```bash
   vercel --prod
   ```
4. **Environment Variables**: Add `VITE_NEWS_API_KEY` and `VITE_AI_TOKEN` in the Vercel project dashboard under **Settings > Environment Variables**.

## 🛡️ Technical Stack
- **Framework**: React 19 (Vite)
- **Styling**: Tailwind CSS v4 (Oxygen)
- **Maps**: Leaflet & React-Leaflet
- **Charts**: Chart.js & React-Chartjs-2
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Toasts**: Sonner
