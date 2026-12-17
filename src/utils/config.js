// One place for the backend address. Production keeps using the Render API;
// set VITE_API_URL in .env.local (e.g. http://localhost:5055) to develop against a local backend.
export const API_BASE = (import.meta.env.VITE_API_URL || "https://mealpal-backend-emoq.onrender.com").replace(/\/$/, "");
