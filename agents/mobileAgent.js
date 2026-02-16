const axios = require("axios");
const delay = require("../utils/delay");

class MobileAgent {
  constructor(id) {
    this.agentId = id;
    this.version = "1.0";
    this.task = "Environmental Data Collection";
    this.state = {};
  }

  async migrateToSensor() {
    console.log(`${this.agentId} migrating to Sensor Node...`);
    await delay(1000);
  }

  async collectData() {
    console.log(`${this.agentId} collecting sensor data...`);
    const response = await axios.get("http://localhost:3000/sensor");
    this.state = response.data;
    console.log("Data collected:", this.state);
  }

  async migrateToCentral() {
    console.log(`${this.agentId} migrating to Central Server...`);
    await delay(1000);
  }

  async deliverData() {
  console.log(`${this.agentId} verifying data integrity...`);
  
  if (!this.state.temperature) {
    console.log("Integrity check failed.");
    return;
  }

  console.log(`${this.agentId} delivering data to Central Server...`);
  
  await axios.post("http://localhost:3000/central", {
    agentId: this.agentId,
    version: this.version,
    task: this.task,
    state: this.state
  });

  console.log("Data delivered successfully.");
}


  async run() {
    await this.migrateToSensor();
    await this.collectData();
    await this.migrateToCentral();
    await this.deliverData();
    console.log(`${this.agentId} task completed.`);
  }
}

module.exports = MobileAgent;
