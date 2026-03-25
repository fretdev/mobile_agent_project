const express = require("express")
const app = express()
const port = 3000
app.use(express.static("public"))
app.use(express.json())
let logs = []
let sensorNodes = [
  { name: "Lagos - Ikeja" },
  { name: "Osun - Osogbo" },
  { name: "Ogun - Abeokuta" },
  { name: "Abuja - FCT" }
]

app.get("/sensor", (req,res)=>{
  const nodeIndex = req.query.node ? parseInt(req.query.node) : 0
  const data = {
    temperature: Math.floor(Math.random()*10)+25,
    humidity: Math.floor(Math.random()*20)+50,
    airQualityIndex: Math.floor(Math.random()*100)+50,
    location: sensorNodes[nodeIndex].name,
    timestamp: new Date().toISOString()
  }
  res.json(data)
})

app.get("/run-agent", async (req,res)=>{
  const { node, temperature, humidity, aqi, timestamp } = req.query
  const nodeIndex = node ? parseInt(node) : 0
  const data = {
    temperature: parseFloat(temperature),
    humidity: parseFloat(humidity),
    airQualityIndex: parseFloat(aqi),
    location: sensorNodes[nodeIndex].name,
    timestamp: timestamp
  }
  logs.push({ agentId:"EnvAgent01", task:"Collect Environmental Data", state:data, ack:`Data received at ${new Date().toLocaleTimeString()}` })
  res.json({ status:"success" })
})

app.get("/logs",(req,res)=>res.json(logs))
app.listen(port, () => {
  console.log(`Server is running at: http://localhost:${port}`);
  console.log(`Check sensor data: http://localhost:${port}/sensor`);
  console.log(`Check logs: http://localhost:${port}/logs`);
});
app.get("/reset", (req,res)=>{
  logs = []
  res.send("System B reset")
})
