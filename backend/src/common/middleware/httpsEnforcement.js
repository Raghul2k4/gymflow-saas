const config = require('../../config');

const httpsEnforcement = (req, res, next) => {
  if (config.nodeEnv === 'production') {
    if (req.headers['x-forwarded-proto'] !== 'https') {
      return res.redirect(301, `https://${req.headers.host}${req.url}`);
    }

    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }

  next();
};

module.exports = httpsEnforcement;
