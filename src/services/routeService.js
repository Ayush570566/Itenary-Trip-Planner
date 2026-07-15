import axios from './apiClient';

const GEOAPIFY_KEY = import.meta.env.VITE_GEOAPIFY_API_KEY;

export const routeService = {
  getRouteAndStops: async (sourceLat, sourceLon, destLat, destLon) => {
    try {
      // 1. Get Route (with timeout to avoid hanging on slow connections)
      const routeUrl = `https://api.geoapify.com/v1/routing?waypoints=${sourceLat},${sourceLon}|${destLat},${destLon}&mode=drive&apiKey=${GEOAPIFY_KEY}`;
      const routeResponse = await axios.get(routeUrl, { timeout: 12000 });
      
      let routePoints = [];
      if (routeResponse.data && routeResponse.data.features && routeResponse.data.features.length > 0) {
        const feature = routeResponse.data.features[0];
        const geomType = feature.geometry.type; // 'LineString' or 'MultiLineString'
        const coords = feature.geometry.coordinates;

        if (geomType === 'LineString') {
          routePoints = coords.map(coord => ({ lon: coord[0], lat: coord[1] }));
        } else if (geomType === 'MultiLineString') {
          for (const segment of coords) {
            for (const coord of segment) {
              routePoints.push({ lon: coord[0], lat: coord[1] });
            }
          }
        } else {
          const flat = coords.flat(2);
          for (let i = 0; i < flat.length - 1; i += 2) {
            routePoints.push({ lon: flat[i], lat: flat[i + 1] });
          }
        }
      }

      // ✅ Downsample to max 600 points to prevent Leaflet from freezing
      // Long routes like Chandigarh→Ladakh return 19,000+ raw points
      const MAX_POINTS = 600;
      if (routePoints.length > MAX_POINTS) {
        const step = Math.ceil(routePoints.length / MAX_POINTS);
        const sampled = [];
        for (let i = 0; i < routePoints.length; i += step) {
          sampled.push(routePoints[i]);
        }
        // Always include the last point so the line reaches the destination
        const last = routePoints[routePoints.length - 1];
        if (sampled[sampled.length - 1] !== last) {
          sampled.push(last);
        }
        routePoints = sampled;
      }

      // 2. Fetch Places Along the route (sample 3 points along the path)
      let suggestedStops = [];
      if (routePoints.length > 0) {
          const numSamples = 3;
          const sampleIndices = [];
          for (let i = 1; i <= numSamples; i++) {
              sampleIndices.push(Math.floor((routePoints.length / (numSamples + 1)) * i));
          }

          for (let index of sampleIndices) {
              const point = routePoints[index];
              if (!point) continue;
              const radius = 10000;
              const categories = 'catering.cafe,tourism.attraction,heritage,natural';
              const placesUrl = `https://api.geoapify.com/v2/places?categories=${categories}&filter=circle:${point.lon},${point.lat},${radius}&bias=proximity:${point.lon},${point.lat}&limit=3&apiKey=${GEOAPIFY_KEY}`;
              
              try {
                  const placesRes = await axios.get(placesUrl, { timeout: 8000 });
                  if (placesRes.data && placesRes.data.features) {
                      const places = placesRes.data.features
                          .filter(f => f.properties.name && f.geometry.coordinates)
                          .map(f => ({
                              name: f.properties.name,
                              lat: f.geometry.coordinates[1],
                              lon: f.geometry.coordinates[0],
                              distance: f.properties.distance,
                              description: f.properties.formatted,
                              category: f.properties.categories[0]
                          }));
                      
                      for (const p of places) {
                          if (!suggestedStops.find(s => s.name === p.name)) {
                              suggestedStops.push(p);
                          }
                      }
                  }
              } catch (e) {
                  console.error("Error fetching places for route point", e);
              }
          }
      }

      const leafLetPositions = routePoints.map(p => [p.lat, p.lon]);

      return {
          routeGeometry: leafLetPositions.length > 0 ? leafLetPositions : null,
          suggestedStops: suggestedStops
      };

    } catch (error) {
      console.error('Error fetching route and stops:', error);
      return { routeGeometry: null, suggestedStops: [] };
    }
  }
};
