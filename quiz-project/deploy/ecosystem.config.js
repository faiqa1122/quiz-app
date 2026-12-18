// pm2 (server par app ko hamesha chalta rakhne wala tool) ki setting.
// Path wahi rakhein jahan EC2 par project ka folder hai.
module.exports = {
  apps: [
    {
      name: "quiz-api",
      cwd: "/home/ubuntu/quiz-project/quiz-api",
      script: "dist/main.js",
      env: { NODE_ENV: "production", PORT: "4000", HOST: "127.0.0.1" },
    },
    {
      name: "quiz-web",
      cwd: "/home/ubuntu/quiz-project/quiz-app",
      script: "npm",
      args: "start",
      env: {
        NODE_ENV: "production",
        PORT: "3000",
        HOSTNAME: "127.0.0.1",
        API_URL: "http://127.0.0.1:4000",
      },
    },
  ],
};
