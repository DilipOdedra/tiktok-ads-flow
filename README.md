# TikTok Ads Creative Flow

A production-quality React application demonstrating a "TikTok Ads Creative Flow" with simulated OAuth and complex form handling.

## 🚀 Features

- **Realistic OAuth Flow**: Simulated "Connect TikTok Ads Account" flow with redirect and code exchange.
- **Premium UI**: Built with Tailwinc CSS and shadcn/ui components for a polished, modern look.
- **GSAP Animations**: Smooth entrance animations for a delightful user experience.
- **Complex Form Logic**:
  - React Hook Form + Zod Validation.
  - Conditional music selection logic (No Music only allowed for Traffic/Reach).
  - File upload simulation with validation.
- **Robust Error Handling**:
  - Global error states.
  - Inline validation feedback.
  - Mocked API failures (Geo-restriction, Token Expiry).

## 🛠 Tech Stack

- **Frontend**: React, Vite, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui, clsx, tailwind-merge
- **Animation**: GSAP
- **State/Routing**: React Router DOM, React Context
- **Forms**: React Hook Form, Zod, @hookform/resolvers

## 📦 Installation & Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```

3. **Open App**
   Navigate to [http://localhost:5173](http://localhost:5173)

## 🧪 Simulation Details

### Authentication
- Click "Connect TikTok Ads Account".
- The app simulates a redirect to TikTok and returns with a `code`.
- The code is exchanged for a mock token which is stored in `localStorage`.

### Ad Creation Logic
- **Objective**: Select between "Traffic" and "Conversions".
- **Music**: 
  - "No Music" is disabled if "Conversions" is selected.
  - "Existing ID" requires validation (mocked success for IDs starting with `m_` and >5 chars).
  - "Upload" simulates a file upload and returns a generated ID.

### Error Simulation
- **Geo-Restriction**: 10% chance on submission.
- **Token Expired**: 5% chance on submission.
- **Music Validation**: Random network errors simulated.

## 📂 Project Structure

```
src/
├── components/
│   ├── layout/       # Dashboard shell
│   └── ui/           # Reusable shadcn components
├── services/         # Mock API services (auth, ads)
├── pages/            # Page components (Login, CreateAd)
├── context/          # AuthContext
├── hooks/            # Custom hooks
└── lib/              # Utilities
```

---
**Note**: This is a frontend-only assignment. All API calls are mocked with `setTimeout` to simulate network latency and errors.
