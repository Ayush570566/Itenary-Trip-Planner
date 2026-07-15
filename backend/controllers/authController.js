const { supabase } = require('../config/supabase');

// POST /api/auth/register
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name }, // stored in user_metadata
      },
    });

    if (error) {
      return res.status(400).json({ message: error.message });
    }

    if (!data.session) {
      // Supabase may require email confirmation depending on settings
      return res.status(201).json({
        message: 'Registration successful. Please confirm your email if required.',
        id: data.user?.id,
        name,
        email,
        token: null,
      });
    }

    res.status(201).json({
      id: data.user.id,
      name: data.user.user_metadata?.name || name,
      email: data.user.email,
      token: data.session.access_token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/auth/login
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return res.status(401).json({ message: error.message });
    }

    res.json({
      id: data.user.id,
      name: data.user.user_metadata?.name || '',
      email: data.user.email,
      token: data.session.access_token,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser };
