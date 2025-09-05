import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getGeocode,
  getWeather,
  createPaymentIntent,
  confirmPaymentIntent,
  createZoomMeeting,
  inviteToZoomMeeting,
  getMarketTrends
} from '../controllers/externalController.js';

const router = express.Router();

// @route   GET /api/external/maps/geocode
// @desc    Get geocode data from Google Maps API
// @access  Private
router.get('/maps/geocode', protect, getGeocode);

// @route   GET /api/external/weather
// @desc    Get weather data
// @access  Private
router.get('/weather', protect, getWeather);

// @route   POST /api/external/payment/create-intent
// @desc    Create a payment intent with Stripe
// @access  Private
router.post('/payment/create-intent', protect, createPaymentIntent);

// @route   POST /api/external/payment/confirm/:id
// @desc    Confirm a payment intent
// @access  Private
router.post('/payment/confirm/:id', protect, confirmPaymentIntent);

// @route   GET /api/external/market-trends
// @desc    Get market trends data
// @access  Private
router.get('/market-trends', protect, getMarketTrends);

// Zoom routes (mock, real-time via websockets)
router.post('/zoom/create', protect, createZoomMeeting);
router.post('/zoom/invite', protect, inviteToZoomMeeting);

export default router;