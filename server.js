require('dotenv').config();

const { createApp } = require('./src/app');
const { env } = require('./src/config/env');

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`Sonic Vault backend is running on port ${env.PORT}`);
});
