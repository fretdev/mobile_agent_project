const sensorTemp=document.getElementById("sensorTemp")
const sensorHum=document.getElementById("sensorHum")
const sensorAQI=document.getElementById("sensorAQI")
const sensorLoc=document.getElementById("sensorLoc")
const sensorTime=document.getElementById("sensorTime")
const agentTemp=document.getElementById("agentTemp")
const agentHum=document.getElementById("agentHum")
const agentAQI=document.getElementById("agentAQI")
const agentLoc=document.getElementById("agentLoc")
const agentTime=document.getElementById("agentTime")
const agentStatusEl=document.getElementById("agentStatus")
const logsEl=document.getElementById("logs")
const arrow1=document.getElementById("arrow1")
const arrow2=document.getElementById("arrow2")
const timelineSteps=[
  document.getElementById("step-init"),
  document.getElementById("step-migrateA"),
  document.getElementById("step-collect"),
  document.getElementById("step-migrateB"),
  document.getElementById("step-deliver"),
  document.getElementById("step-idle"),
]
function delay(ms){return new Promise(resolve=>setTimeout(resolve,ms))}
function setTimeline(i){timelineSteps.forEach((el,j)=>el.classList.toggle("active",i===j))}
function updateSensorCard(d){
  sensorTemp.textContent=d.temperature+" °C"
  sensorHum.textContent=d.humidity+" %"
  sensorAQI.textContent=d.airQualityIndex
  sensorLoc.textContent=d.location
  sensorTime.textContent=new Date(d.timestamp).toLocaleTimeString()
}
function updateAgentCard(d){
  agentTemp.textContent=d.temperature+" °C"
  agentHum.textContent=d.humidity+" %"
  agentAQI.textContent=d.airQualityIndex
  agentLoc.textContent=d.location
  agentTime.textContent=new Date(d.timestamp).toLocaleTimeString()
}
async function updateSensorData(node=0){
  const res=await fetch(`/sensor?node=${node}`)
  const data=await res.json()
  updateSensorCard(data)
  return data
}
async function loadLogs(){
  const res=await fetch("/logs")
  const data=await res.json()
  if(data.length===0) logsEl.textContent="No logs yet."
  else{
    logsEl.innerHTML=""
    data.forEach((d,i)=>{
      const card=document.createElement("div")
      card.className="data-box"
      card.innerHTML=`
        <div class="data-row"><span class="label">#${i+1} Agent:</span> <span class="value">${d.agentId}</span></div>
        <div class="data-row"><span class="label">Task:</span> <span class="value">${d.task}</span></div>
        <div class="data-row"><span class="label">Temperature:</span> <span class="value">${d.state.temperature} °C</span></div>
        <div class="data-row"><span class="label">Humidity:</span> <span class="value">${d.state.humidity} %</span></div>
        <div class="data-row"><span class="label">Air Quality:</span> <span class="value">${d.state.airQualityIndex}</span></div>
        <div class="data-row"><span class="label">Location:</span> <span class="value">${d.state.location}</span></div>
        <div class="data-row"><span class="label">Timestamp:</span> <span class="value">${new Date(d.state.timestamp).toLocaleTimeString()}</span></div>
        <div class="data-row" style="color:#fbbf24"><b>Ack:</b> ${d.ack}</div>
      `
      if(d.state.temperature>30) card.style.background="#dc2626"
      if(d.state.airQualityIndex>100) card.style.background="#b91c1c"
      logsEl.appendChild(card)
    })
  }
}
async function moveAgent(toElement, glow=false){
  const agent=document.getElementById("agent")
  const ar=agent.getBoundingClientRect()
  const tr=toElement.getBoundingClientRect()
  const dx=tr.left-ar.left
  const dy=tr.top-ar.top
  if(glow) agent.style.boxShadow="0 0 25px #facc15"
  agent.style.transform=`translate(${dx}px,${dy}px)`
  await delay(1000)
  agent.style.transform='translate(0,0)'
  agent.style.boxShadow="0 0 15px rgba(0,0,0,0.5)"
}
async function runAgent(){
  setTimeline(0)
  arrow1.style.transform="scale(1)"
  arrow2.style.transform="scale(1)"
  agentStatusEl.textContent="Deciding node..."
  setTimeline(1)

  const nodeData0=await updateSensorData(0)
  const nodeData1=await updateSensorData(1)
  const targetNode=nodeData0.temperature>nodeData1.temperature?0:1

  agentStatusEl.textContent=`Migrating to Node ${targetNode+1}`
  setTimeline(1)
  arrow1.style.transform="scale(1.5)"
  await moveAgent(document.getElementById("systemA"))

  agentStatusEl.textContent="Collecting data..."
  setTimeline(2)
  const sensorData=await updateSensorData(targetNode)
  updateAgentCard(sensorData)
  await moveAgent(document.getElementById("agent"), true)
  arrow1.style.transform="scale(1)"
  await delay(500)

  if(sensorData.temperature>30) agentStatusEl.textContent="Warning: High Temperature!"
  if(sensorData.airQualityIndex>100) agentStatusEl.textContent="Warning: High AQI!"

  agentStatusEl.textContent="Migrating to Central Server..."
  setTimeline(3)
  arrow2.style.transform="scale(1.5)"
  await moveAgent(document.getElementById("systemB"), true)

  agentStatusEl.textContent="Delivering data..."
  setTimeline(4)
  await fetch(`/run-agent?node=${targetNode}&temperature=${sensorData.temperature}&humidity=${sensorData.humidity}&aqi=${sensorData.airQualityIndex}&timestamp=${sensorData.timestamp}`)
  arrow2.style.transform="scale(1)"
  await delay(500)

  agentStatusEl.textContent="Idle"
  setTimeline(5)
  await loadLogs()
}
updateSensorData()
loadLogs()
const resetBtn = document.getElementById("resetBtn")

async function resetSystem() {
  await fetch("/reset")
  agentTemp.textContent="--"
  agentHum.textContent="--"
  agentAQI.textContent="--"
  agentLoc.textContent="--"
  agentTime.textContent="--"
  logsEl.textContent="No logs yet"
}

resetBtn.addEventListener("click", resetSystem)

