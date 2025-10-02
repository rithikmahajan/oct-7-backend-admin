module.exports = {
  apps: [{
    name: 'yoraa-backend',
    script: 'index.js',
    instances: 1,
    exec_mode: 'cluster',
    env_production: {
      NODE_ENV: 'production',
      PORT: 8000,
      HOST: "0.0.0.0",
      MONGO_URI: "mongodb+srv://rithik27:rithik27@cluster0.yuzdh.mongodb.net/yoraa1?retryWrites=true&w=majority&appName=Cluster0"
    },
    log_file: './logs/combined.log',
    out_file: './logs/out.log',
    error_file: './logs/error.log',
    log_date_format: 'YYYY-MM-DD HH:mm Z'
  }]
}
