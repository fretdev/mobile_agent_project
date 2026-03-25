const express = require("express");
const app = express();
const port = 3000;

app.use(express.static("public"));
app.use(express.json());

let logs = [];

const sensorNodes = [
  { name: "Lagos - Ikeja" },
  { name: "Osun - Osogbo" },
  { name: "Ogun - Abeokuta" },
  { name: "Abuja - FCT" },
  { name: "Plateau - Jos" }
];

app.get("/sensor", (req, res) => {
  const requestedIndex = parseInt(req.query.node);
  const nodeIndex = (requestedIndex >= 0 && requestedIndex < sensorNodes.length) ? requestedIndex : 0;
  
  const data = {
    temperature: Math.floor(Math.random() * 10) + 25,
    humidity: Math.floor(Math.random() * 20) + 50,
    airQualityIndex: Math.floor(Math.random() * 100) + 50,
    location: sensorNodes[nodeIndex].name,
    timestamp: new Date().toISOString()
  };
  res.json(data);
});

app.get("/run-agent", async (req, res) => {
  const { node, temperature, humidity, aqi, timestamp } = req.query;
  const requestedIndex = parseInt(node);
  const nodeIndex = (requestedIndex >= 0 && requestedIndex < sensorNodes.length) ? requestedIndex : 0;
  
  const data = {
    temperature: parseFloat(temperature) || 0,
    humidity: parseFloat(humidity) || 0,
    airQualityIndex: parseFloat(aqi) || 0,
    location: sensorNodes[nodeIndex].name,
    timestamp: timestamp || new Date().toISOString()
  };

  logs.push({ 
    agentId: "EnvAgent01", 
    task: "Collect Environmental Data", 
    state: data, 
    ack: `Data received at ${new Date().toLocaleTimeString()}` 
  });
  
  res.json({ status: "success" });
});

app.get("/logs", (req, res) => res.json(logs));

app.get("/reset", (req, res) => {
  logs = [];
  res.send("System B reset");
});

app.listen(port, () => {
  console.log(`Server is running at: http://localhost:${port}`);
  console.log(`Check sensor data: http://localhost:${port}/sensor?node=0`);
  console.log(`Check logs: http://localhost:${port}/logs`);
});