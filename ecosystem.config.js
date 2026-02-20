/**
 * PM2 Ecosystem — The Hive
 * Keeps all 3 processes alive 24/7, auto-restarts on crash.
 *
 * Start everything:   pm2 start ecosystem.config.js
 * Stop everything:    pm2 stop all
 * View logs:          pm2 logs
 * Dashboard:          pm2 monit
 * Auto-start on boot: pm2 startup  (run the command it gives you)
 *                     pm2 save
 */

module.exports = {
  apps: [
    {
      name: "hive-server",
      script: "node_modules/.bin/next",
      args: "dev",
      cwd: "C:/Users/HP/ship-faster/the-hive",
      env: { NODE_ENV: "development" },
      watch: false,
      max_restarts: 10,
      restart_delay: 5000,
    },
    {
      name: "hive-daemon",
      script: "scripts/daemon.js",
      cwd: "C:/Users/HP/ship-faster/the-hive",
      watch: false,
      max_restarts: 20,
      restart_delay: 10000,
      // Wait 30s for hive-server to be ready before starting daemon
      wait_ready: false,
      listen_timeout: 30000,
    },
    {
      name: "hive-jobs",
      script: "scripts/freelance-cron.mjs",
      cwd: "C:/Users/HP/ship-faster/the-hive",
      watch: false,
      max_restarts: 20,
      restart_delay: 60000, // wait 1 min before restart on crash
    },
  ],
};
