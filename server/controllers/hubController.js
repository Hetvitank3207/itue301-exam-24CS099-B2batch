const NodeCache = require('node-cache');
const Hub = require('../models/Hub');

const HUBS_CACHE_KEY = 'hubs:all';
const hubCache = new NodeCache({ stdTTL: 60 });

async function getHubs(req, res, next) {
  try {
    const cachedPayload = hubCache.get(HUBS_CACHE_KEY);
    if (cachedPayload) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json(cachedPayload);
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    const payload = {
      success: true,
      count: hubs.length,
      hubs,
    };

    hubCache.set(HUBS_CACHE_KEY, payload);
    res.set('X-Cache', 'MISS');
    return res.status(200).json(payload);
  } catch (err) {
    return next(err);
  }
}

async function toggleHubOperational(req, res, next) {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();
    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      hub,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getHubs, toggleHubOperational };
