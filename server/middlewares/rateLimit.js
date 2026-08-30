function createRateLimit({ windowMs, max, message }) {
  const attempts = new Map();

  return function rateLimit(req, res, next) {
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const attempt = attempts.get(key);

    if (!attempt || now - attempt.startedAt > windowMs) {
      attempts.set(key, { startedAt: now, count: 1 });
      return next();
    }

    if (attempt.count >= max) {
      const retryAfter = Math.ceil((windowMs - (now - attempt.startedAt)) / 1000);
      res.set("Retry-After", String(retryAfter));
      return res.status(429).json({
        success: false,
        message: message || "Trop de tentatives. Réessayez plus tard.",
      });
    }

    attempt.count += 1;
    attempts.set(key, attempt);
    return next();
  };
}

function createLoginRateLimit({ windowMs, max }) {
  const attempts = new Map();

  function loginRateLimit(req, res, next) {
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const attempt = attempts.get(key);

    if (!attempt || now - attempt.startedAt > windowMs) {
      attempts.set(key, { startedAt: now, count: 0 });
      return next();
    }

    if (attempt.count >= max) {
      const retryAfter = Math.ceil((windowMs - (now - attempt.startedAt)) / 1000);
      res.set("Retry-After", String(retryAfter));
      return res.status(429).json({
        success: false,
        message: "Trop de tentatives. Réessayez plus tard.",
      });
    }

    return next();
  }

  function recordFailure(req) {
    const key = req.ip || req.socket.remoteAddress || "unknown";
    const attempt = attempts.get(key) || {
      startedAt: Date.now(),
      count: 0,
    };
    attempt.count += 1;
    attempts.set(key, attempt);
  }

  function clear(req) {
    attempts.delete(req.ip || req.socket.remoteAddress || "unknown");
  }

  return { loginRateLimit, recordFailure, clear };
}

module.exports = {
  createRateLimit,
  createLoginRateLimit,
};
