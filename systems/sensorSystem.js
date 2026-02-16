function generateSensorData() {
  return {
    temperature: Math.floor(Math.random() * 10) + 25,
    humidity: Math.floor(Math.random() * 30) + 50,
    airQualityIndex: Math.floor(Math.random() * 100) + 50,
    location: "Remote Node A",
    timestamp: new Date()
  };
}

module.exports = generateSensorData;
