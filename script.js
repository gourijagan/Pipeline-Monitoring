
let monitoringInterval = null;
let pressureHistory = [];
let chart;

function startMonitoring() {
    if (monitoringInterval !== null) {
        clearInterval(monitoringInterval);
        monitoringInterval = null;
    }
    if (monitoringInterval) clearInterval(monitoringInterval);

    initializeChart();

    monitoringInterval = setInterval(generateData, 5000);

    document.getElementById("pipelineType").disabled = true;

    chart.data.labels = [];
    chart.data.datasets[0].data = [];
    chart.update();
}

function generateData() {

    let type = document.getElementById("pipelineType").value;

    let inputFlow = Math.floor(Math.random() * 100);
    let outputFlow = Math.floor(Math.random() * 100);
    let pressure = Math.floor(Math.random() * 100);

    document.getElementById("inputFlow").innerText = inputFlow;
    document.getElementById("outputFlow").innerText = outputFlow;
    document.getElementById("pressure").innerText = pressure;

    let status = detectLeak(type, inputFlow, outputFlow, pressure);

    updateHistory(inputFlow, outputFlow, pressure, status);
    updateChart(pressure);
}

function detectLeak(type, input, output, pressure) {

    let difference = input - output;
    let leakDetected = false;
    let severity = "SAFE";

    // 1️⃣ Mass Balance Check
    if (difference > 20) {
        leakDetected = true;
        severity = "SEVERE LEAK \n Possible major pipe rupture or valve failure";
    }
    else if (difference > 10) {
        leakDetected = true;
        severity = "MODERATE LEAK \n Maybe a crack,joint leak,loose fittings or valve issue";
    }

    // 2️⃣ Pressure Threshold
    if (pressure < 25) {
        leakDetected = true;
        severity = "PRESSURE DROP LEAK \n Maybe a pipe crack or a hole causing pressure loss";
    }

    // 3️⃣ Moving Average Anomaly
    pressureHistory.push(pressure);
    if (pressureHistory.length > 5) {
        pressureHistory.shift();
    }

    let avg = pressureHistory.reduce((a, b) => a + b, 0) / pressureHistory.length;

    if (Math.abs(pressure - avg) > 30) {
        leakDetected = true;
        severity = "ANOMALY DETECTED \n Sudden pressure variation detected, maybe a sudden valve closure,partial pipeline blockage,pressure surge or transient leak";
    }

    let statusElement = document.getElementById("status");

    if (leakDetected) {
        statusElement.innerText = severity;
        statusElement.style.color = "red";
    } else {
        statusElement.innerText = "SAFE";
        statusElement.style.color = "green";
    }

    return severity;
}

function updateHistory(input, output, pressure, status) {

    let table = document.getElementById("historyTable");

    let row = table.insertRow(0);

    row.insertCell(0).innerText = new Date().toLocaleTimeString();
    row.insertCell(1).innerText = input;
    row.insertCell(2).innerText = output;
    row.insertCell(3).innerText = pressure;
    row.insertCell(4).innerText = status;
}

function initializeChart() {

    let ctx = document.getElementById("pressureChart").getContext("2d");

    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Pressure',
                data: [],
                borderColor: 'cyan',
                fill: false
            }]
        }
    });
}

function updateChart(pressure) {

    chart.data.labels.push(new Date().toLocaleTimeString());
    chart.data.datasets[0].data.push(pressure);

    if (chart.data.labels.length > 10) {
        chart.data.labels.shift();
        chart.data.datasets[0].data.shift();
    }

    chart.update();
}
function clearHistory() {
    document.getElementById("historyTable").innerHTML="";
    pressureHistory=[];
    chart.data.labels=[];
    chart.data.datasets[0].data=[];
    chart.update();

}
function stopMonitoring() {
    if (monitoringInterval) {
        clearInterval(monitoringInterval);
        monitoringInterval = null;
    }
    document.getElementById("status").innerText = "Monitoring Stopped";
    document.getElementById("status").style.color = "yellow";

    document.getElementById("pipelineType").disabled = false;

}