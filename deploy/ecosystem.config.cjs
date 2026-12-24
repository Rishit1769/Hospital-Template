// PM2 process definitions for the self-hosted hospital website.
//   pm2 start deploy/ecosystem.config.cjs && pm2 save
module.exports = {
  apps: [
    {
      name: "hospital",
      script: "/home/rishit/Hospital-Template/deploy/hospital-start.sh",
      interpreter: "bash",
      cwd: "/home/rishit/Hospital-Template",
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "512M",
      autorestart: true,
    },
    {
      name: "hospital-tunnel",
      script: "/home/rishit/Hospital-Template/deploy/hospital-tunnel.sh",
      interpreter: "bash",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
    },
  ],
};
