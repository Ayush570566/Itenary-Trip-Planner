const { getUserClient } = require('../config/supabase');

// Maps Supabase snake_case row → camelCase for frontend compatibility
const mapItinerary = (row) => ({
  id: row.id,
  _id: row.id,                        // backwards compat for existing frontend code
  userId: row.user_id,
  destination: row.destination,
  title: row.title,
  name: row.name,
  description: row.description,
  analytics: row.analytics,
  totalDays: row.total_days,
  days: row.days || [],
  hotels: row.hotels || [],
  restaurants: row.restaurants || [],
  attractions: row.attractions || [],
  routes: row.routes || [],
  weather: row.weather,
  previewImage: row.preview_image,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

// POST /api/itineraries/save
const saveItinerary = async (req, res) => {
  const {
    destination, title, name, description, analytics,
    totalDays, days, hotels, restaurants, attractions,
    routes, weather, previewImage,
  } = req.body;

  try {
    const db = getUserClient(req.token);

    const { data, error } = await db
      .from('itineraries')
      .insert({
        user_id: req.user.id,
        destination,
        title,
        name,
        description,
        analytics,
        total_days: totalDays,
        days,
        hotels: hotels || [],
        restaurants: restaurants || [],
        attractions: attractions || [],
        routes: routes || [],
        weather,
        preview_image: previewImage,
      })
      .select()
      .single();

    if (error) return res.status(500).json({ message: error.message });

    res.status(201).json(mapItinerary(data));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/itineraries/user
const getUserItineraries = async (req, res) => {
  try {
    const db = getUserClient(req.token);

    const { data, error } = await db
      .from('itineraries')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ message: error.message });

    res.json((data || []).map(mapItinerary));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/itineraries/:id
const getItineraryById = async (req, res) => {
  try {
    const db = getUserClient(req.token);

    const { data, error } = await db
      .from('itineraries')
      .select('*')
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ message: 'Itinerary not found' });
    }

    res.json(mapItinerary(data));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/itineraries/:id
const deleteItinerary = async (req, res) => {
  try {
    const db = getUserClient(req.token);

    const { error } = await db
      .from('itineraries')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (error) return res.status(500).json({ message: error.message });

    res.json({ message: 'Itinerary removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  saveItinerary,
  getUserItineraries,
  getItineraryById,
  deleteItinerary,
};
