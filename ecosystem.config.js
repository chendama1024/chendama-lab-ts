module.exports = {
  apps: [{
    name: 'lab',
    script: 'npm',          // 核心变化：执行 npm 命令
    args: 'start',          // 参数是 start
    cwd: '/var/www/lab',
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 20090
    }
  }]
}
