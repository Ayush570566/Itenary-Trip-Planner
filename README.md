# TravelFlow - Smart Itinerary & Travel Router

TravelFlow is a full-stack travel itinerary planning application that helps users generate, view, optimize, and save custom travel routes and itineraries. It integrates maps, location-based interest points, weather forecasts, and premium routes.

---

## Features

* **Custom Travel Itineraries**: Generate detailed day-by-day travel plans.
* **Interactive Routing & Maps**: Powered by Leaflet to render routes, source-to-destination directions, and stops.
* **POI Discovery**: Discover local attractions, hotels, and restaurants along the route (OpenTripMap, Geoapify).
* **Weather Forecasts**: View the 5-day weather forecast for destinations.
* **Authentication Layer**: Complete, secured signup/login flow using Supabase Authentication.
* **Saved Trips Manager**: Save generated itineraries to a personal profile and load/delete them anytime.
* **Export Options**: Export itineraries to PDF or capture them as high-quality images.

---

## Technologies Used

### Frontend
* **Vite + React (19)**: Fast build tool and component framework.
* **Tailwind CSS**: Utility-first CSS styling framework.
* **Leaflet & React-Leaflet**: Open-source interactive map rendering.
* **Framer Motion**: Smooth micro-interactions and transitions.
* **Axios**: Promised-based HTTP client for API communication.
* **Recharts**: Responsive visual analytics.

### Backend
* **Node.js + Express**: RESTful API server.
* **Supabase SDK**: User authentication verification and PostgreSQL database query management.
* **Mongoose (Optional)**: Support for MongoDB connection schemas.

---

## Installation & Setup

### 1. Clone the repository
```bash
git clone <your-repository-url>
cd itenaryTripp/itenaryTripp
```

### 2. Install Dependencies
Install dependencies for both frontend and backend directories:
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

---

## Environment Variables Configuration

Create `.env` files in both the frontend (root directory) and the backend directories using the templates below.

### Frontend Env (`/.env`)
Create a `.env` file in the main folder:
```env
# Backend Server Base URL
VITE_BACKEND_URL=http://localhost:5000

# Supabase Credentials
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# External Travel API Keys
VITE_OPENTRIPMAP_API_KEY=your_opentripmap_key
VITE_ORS_API_KEY=your_openrouteservice_key
VITE_GEOAPIFY_API_KEY=your_geoapify_key
VITE_WEATHER_API_KEY=your_openweathermap_key
VITE_GROK_API_KEY=your_grok_key
VITE_UNSPLASH_ACCESS_KEY=your_unsplash_access_key
```

### Backend Env (`/backend/.env`)
Create a `.env` file inside the `backend/` folder:
```env
PORT=5000
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
MONGO_URI=mongodb://127.0.0.1:27017/itenary_db
```

---

## Running the Application

To run the application locally, start both the backend and frontend servers:

### Start the Backend Server
```bash
cd backend
npm run dev
```
The server will run on `http://localhost:5000`.

### Start the Frontend Server
In a new terminal window at the root of `itenaryTripp/itenaryTripp`:
```bash
npm run dev
```
The application will open at `http://localhost:5173/`.

---

## Deployment Instructions

1. **Frontend**: The React application is built on Vite and can be easily built for production using `npm run build` and deployed to static hosting platforms like Vercel, Netlify, or AWS S3. Be sure to configure the frontend environment variables in your deployment dashboard.
2. **Backend**: The Express backend can be deployed to Node.js hosts like Railway, Render, Fly.io, or Heroku. Remember to add `PORT`, `SUPABASE_URL`, and `SUPABASE_ANON_KEY` to the service variables.
3. **Database & Auth**: Ensure Row-Level Security (RLS) is enabled in your Supabase dashboard on the `itineraries` table, with matching read/write policies for authenticated users.

# TravelFlow - AI Powered Itinerary Trip Planner

## 🚀 Live Demo

🌐 **Frontend:** https://itenary-trip-planner.vercel.app

🔗 **Backend API:** https://itenary-trip-planner.onrender.com

---


