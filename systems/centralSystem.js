let storedData = [];

function saveData(data) {
  storedData.push(data);
  return { message: "Data stored successfully in Central System" };
}

function getLogs() {
  return storedData;
}

module.exports = { saveData, getLogs };
