import axios from 'axios';

// Mock API keys (in production, these should be in .env file)
const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY || 'YOUR_GOOGLE_MAPS_API_KEY';
const WEATHER_API_KEY = process.env.WEATHER_API_KEY || 'YOUR_WEATHER_API_KEY';
const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY || 'YOUR_STRIPE_SECRET_KEY';
const MARKET_TRENDS_API_KEY = process.env.MARKET_TRENDS_API_KEY || 'd2qnropr01qn21mkbsi0d2qnropr01qn21mkbsig';

/**
 * @desc    Get geocode data from Google Maps API
 * @route   GET /api/external/maps/geocode
 * @access  Private
 */
const getGeocode = async (req, res) => {
  try {
    const { address } = req.query;
    
    if (!address) {
      return res.status(400).json({ message: 'Address is required' });
    }
    
    // In a real implementation, you would call the Google Maps API
    // For now, we'll return mock data if no API key is provided
    if (GOOGLE_MAPS_API_KEY === 'YOUR_GOOGLE_MAPS_API_KEY') {
      // Mock response
      return res.json({
        results: [
          {
            formatted_address: address,
            geometry: {
              location: {
                lat: 40.7128,
                lng: -74.0060
              }
            }
          }
        ],
        status: 'OK'
      });
    }
    
    // Real implementation
    const response = await axios.get(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${GOOGLE_MAPS_API_KEY}`
    );
    
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching geocode data:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Get weather data
 * @route   GET /api/external/weather
 * @access  Private
 */
const getWeather = async (req, res) => {
  try {
    const { lat, lng } = req.query;
    
    if (!lat || !lng) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }
    
    // In a real implementation, you would call a weather API
    // For now, we'll return mock data if no API key is provided
    if (WEATHER_API_KEY === 'YOUR_WEATHER_API_KEY') {
      // Mock response
      return res.json({
        location: {
          name: 'New York',
          region: 'New York',
          country: 'United States of America',
          lat: parseFloat(lat),
          lon: parseFloat(lng),
          localtime: new Date().toISOString()
        },
        current: {
          temp_c: 22,
          temp_f: 71.6,
          condition: {
            text: 'Partly cloudy',
            icon: '//cdn.weatherapi.com/weather/64x64/day/116.png'
          },
          wind_mph: 5.6,
          wind_kph: 9.0,
          humidity: 65
        }
      });
    }
    
    // Real implementation
    const response = await axios.get(
      `https://api.weatherapi.com/v1/current.json?key=${WEATHER_API_KEY}&q=${lat},${lng}`
    );
    
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching weather data:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Create a payment intent with Stripe
 * @route   POST /api/external/payment/create-intent
 * @access  Private
 */
const createPaymentIntent = async (req, res) => {
  try {
    const { amount, currency = 'usd', description } = req.body;
    
    if (!amount) {
      return res.status(400).json({ message: 'Amount is required' });
    }
    
    // In a real implementation, you would use the Stripe SDK
    // For now, we'll return mock data if no API key is provided
    if (STRIPE_SECRET_KEY === 'YOUR_STRIPE_SECRET_KEY') {
      // Mock response
      return res.json({
        id: 'pi_' + Math.random().toString(36).substring(2, 15),
        object: 'payment_intent',
        amount: amount,
        currency: currency,
        status: 'requires_payment_method',
        client_secret: 'pi_secret_' + Math.random().toString(36).substring(2, 15),
        description: description || 'Payment for services'
      });
    }
    
    // Real implementation would be:
    // const stripe = require('stripe')(STRIPE_SECRET_KEY);
    // const paymentIntent = await stripe.paymentIntents.create({
    //   amount,
    //   currency,
    //   description
    // });
    // res.json(paymentIntent);
    
    res.status(501).json({ message: 'Stripe integration not implemented' });
  } catch (error) {
    console.error('Error creating payment intent:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

/**
 * @desc    Confirm a payment intent
 * @route   POST /api/external/payment/confirm/:id
 * @access  Private
 */
const confirmPaymentIntent = async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_method } = req.body;
    
    if (!payment_method) {
      return res.status(400).json({ message: 'Payment method is required' });
    }
    
    // In a real implementation, you would use the Stripe SDK
    // For now, we'll return mock data if no API key is provided
    if (STRIPE_SECRET_KEY === 'YOUR_STRIPE_SECRET_KEY') {
      // Mock response
      return res.json({
        id: id,
        object: 'payment_intent',
        status: 'succeeded',
        amount: 1000, // Example amount
        currency: 'usd',
        payment_method: payment_method
      });
    }
    
    // Real implementation would be:
    // const stripe = require('stripe')(STRIPE_SECRET_KEY);
    // const paymentIntent = await stripe.paymentIntents.confirm(id, {
    //   payment_method
    // });
    // res.json(paymentIntent);
    
    res.status(501).json({ message: 'Stripe integration not implemented' });
  } catch (error) {
    console.error('Error confirming payment:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// --- Zoom endpoints (mock) ---
const createZoomMeeting = async (req, res) => {
  const { topic } = req.body;
  // Mock Zoom meeting creation
  const meeting = {
    id: 'zoom_' + Math.random().toString(36).substring(2,10),
    topic: topic || 'Meeting',
    join_url: `https://zoom.us/j/${Math.floor(100000000 + Math.random()*900000000)}`
  };
  res.json(meeting);
};

const inviteToZoomMeeting = async (req, res) => {
  try {
    const { join_url, roles = [], topic } = req.body;
    const websocketServer = req.app.get('websocketServer');
    if (websocketServer && roles.length) {
      roles.forEach(role => {
        websocketServer.broadcast('zoom_invite', {
          join_url,
          topic: topic || 'Meeting',
          invitedRole: role,
          invitedBy: { id: req.user._id, name: req.user.name, userType: req.user.userType }
        }, `userType:${role}`);
      });
    }
    res.json({ status: 'ok' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

/**
 * @desc    Get market trends data
 * @route   GET /api/external/market-trends
 * @access  Private
 */
const getMarketTrends = async (req, res) => {
  try {
    const { symbol, timeframe } = req.query;

    if (!symbol) {
      return res.status(400).json({ message: 'Symbol is required' });
    }

    // In a real implementation, you would call a market trends API
    // For now, we'll return mock data if no API key is provided
    if (MARKET_TRENDS_API_KEY === 'd2qnropr01qn21mkbsi0d2qnropr01qn21mkbsig') {
      // Mock response for market trends
      const mockTrends = {
        symbol: symbol.toUpperCase(),
        timeframe: timeframe || '1D',
        currentPrice: 150.25,
        change: 2.45,
        changePercent: 1.66,
        volume: 45678900,
        marketCap: 2500000000,
        high52Week: 180.50,
        low52Week: 120.75,
        trend: 'bullish',
        data: [
          { timestamp: Date.now() - 86400000, price: 147.80 },
          { timestamp: Date.now() - 43200000, price: 149.20 },
          { timestamp: Date.now(), price: 150.25 }
        ],
        indicators: {
          rsi: 65.4,
          macd: 1.25,
          movingAverage50: 145.80,
          movingAverage200: 142.30
        }
      };

      return res.json(mockTrends);
    }

    // Real implementation would call the actual market trends API
    // const response = await axios.get(
    //   `https://api.markettrends.com/v1/data?symbol=${symbol}&timeframe=${timeframe}&apikey=${MARKET_TRENDS_API_KEY}`
    // );
    // res.json(response.data);

    res.status(501).json({ message: 'Market trends API integration not fully implemented' });
  } catch (error) {
    console.error('Error fetching market trends data:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export {
  getGeocode,
  getWeather,
  createPaymentIntent,
  confirmPaymentIntent,
  createZoomMeeting,
  inviteToZoomMeeting,
  getMarketTrends
};