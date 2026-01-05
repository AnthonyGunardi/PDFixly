const NodeCache = require('node-cache');

const cache = new NodeCache({
  stdTTL: 60, // 1 minute TTL
  checkperiod: 30, // clean every 30s
  useClones: false, // reduce GC pressure
  deleteOnExpire: true, // remove expired keys immediately
  maxKeys: 500, // safety cap (adjust as needed)
});

module.exports = cache;
