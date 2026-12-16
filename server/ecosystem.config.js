module.exports = {
  apps: [
    {
      name: 'nomadly-scan-api',
      script: './api/index.js',
      cwd: '/opt/nomadly-api',
      env: { NODE_ENV: 'production', PORT: 3001 },
      max_memory_restart: '2G',
      error_file: '/var/log/nomadly-api-error.log',
      out_file: '/var/log/nomadly-api-out.log'
    }
  ]
};
