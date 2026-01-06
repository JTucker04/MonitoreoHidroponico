// --- 1. CONFIGURACIÓN Y CONSTANTES ---
const MAX_LITERS = 50.0;
const DURATION_HOURS = 24;
const TOTAL_POINTS = 30;
const DATA_INTERVAL_MS = (DURATION_HOURS * 3600 * 1000) / TOTAL_POINTS;

// Rangos Ideales para CE y Temperatura (Según el proyecto)
const IDEAL_PH_MIN = 5.8;
const IDEAL_PH_MAX = 6.8;
const IDEAL_CE_MIN = 1.5; // mS/cm
const IDEAL_CE_MAX = 2.2; // mS/cm
const TEMP_CRITICAL = 30.0; // ºC

// Rangos de Simulación para el cálculo del anillo CE
const MAX_CE_SIM = 3.0;
const MIN_CE_SIM = 1.0;
const TOTAL_CE_RANGE = MAX_CE_SIM - MIN_CE_SIM;

// Variable global para almacenar las instancias de Chart
let charts = {};

// --- 2. GENERACIÓN DE DATOS SIMULADOS ---

function generateSimulatedData(numPoints) {
  const labels = [];
  const phData = [];
  const waterData = []; // Porcentaje
  const ceData = []; // mS/cm
  const tempData = []; // ºC

  let currentTime = new Date();
  currentTime.setHours(currentTime.getHours() - DURATION_HOURS);

  // Valores iniciales
  let currentPH = 6.2;
  let currentWaterPercent = 90;
  let currentCE = 1.8;
  let currentTemp = 24.0;

  for (let i = 0; i < numPoints; i++) {
    labels.push(
      currentTime.toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    );

    // Simulación:
    currentPH += (Math.random() - 0.5) * 0.2;
    currentPH = Math.max(5.5, Math.min(7.0, currentPH));
    phData.push(parseFloat(currentPH.toFixed(1)));

    currentWaterPercent -= Math.random() * 0.5; // Disminución más lenta
    currentWaterPercent = Math.max(0, Math.min(100, currentWaterPercent));
    waterData.push(parseFloat(currentWaterPercent.toFixed(1)));

    currentCE += (Math.random() - 0.5) * 0.1;
    currentCE = Math.max(MIN_CE_SIM, Math.min(MAX_CE_SIM, currentCE));
    ceData.push(parseFloat(currentCE.toFixed(2)));

    currentTemp += (Math.random() - 0.5) * 0.3;
    currentTemp = Math.max(22.0, Math.min(31.0, currentTemp)); // Permitir que suba a crítico
    tempData.push(parseFloat(currentTemp.toFixed(1)));

    currentTime = new Date(currentTime.getTime() + DATA_INTERVAL_MS);
  }

  return { labels, phData, waterData, ceData, tempData };
}

const simulatedData = generateSimulatedData(TOTAL_POINTS);

// --- 3. FUNCIONES DE VISTAS (LOGIN/REGISTRO) ---

function showRegister() {
  document.getElementById('login-form').classList.add('hidden');
  document.getElementById('register-form').classList.remove('hidden');
}

function showLogin() {
  document.getElementById('register-form').classList.add('hidden');
  document.getElementById('login-form').classList.remove('hidden');
}

function switchToDashboard() {
  const authScreen = document.getElementById('auth-screen');
  const dashboardScreen = document.getElementById('dashboard-screen');

  // 1. Oculta la pantalla de autenticación y muestra el dashboard
  authScreen.classList.add('hidden');
  dashboardScreen.classList.remove('hidden');

  // 2. Llama a las funciones de datos y gráficos
  updateIndicators();
  // CORRECCIÓN CLAVE: Llama a createCharts aquí, después de que el canvas es visible
  createCharts();
}

function simulatedLogin() {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  if (email && password) {
    alert('Simulación: Acceso exitoso como ' + email);
    switchToDashboard();
  } else {
    alert('Por favor, ingresa correo y contraseña.');
  }
}

function simulatedRegister() {
  const email = document.getElementById('register-email').value;
  const password = document.getElementById('register-password').value;

  if (email && password) {
    alert('Simulación: Cuenta creada para ' + email + '. Accediendo...');
    switchToDashboard();
  } else {
    alert('Por favor, completa todos los campos.');
  }
}

// --- 4. FUNCIONES DE ACTUALIZACIÓN DE INDICADORES ---

function updateIndicators() {
  // Tomar el último punto de datos como el "actual"
  const lastPH = simulatedData.phData.slice(-1)[0];
  const lastWaterPercent = simulatedData.waterData.slice(-1)[0];
  const lastCE = simulatedData.ceData.slice(-1)[0];
  const lastTemp = simulatedData.tempData.slice(-1)[0];

  // --- A. Nivel de Agua ---
  const lastWaterLiters = (lastWaterPercent / 100) * MAX_LITERS;
  document.getElementById('water-fill').style.height = `${lastWaterPercent}%`;
  document.getElementById('valor-agua').textContent =
    `${lastWaterLiters.toFixed(1)} L`;
  document.getElementById('porcentaje-agua').textContent =
    `${lastWaterPercent.toFixed(0)}%`;

  // --- B. Nivel de pH ---
  const valorPh = document.getElementById('valor-ph');
  const phBar = document.getElementById('ph-bar');
  const phAlert = document.getElementById('alert-ph');
  // Calcula la posición como porcentaje de 0 a 14
  const phPosition = (lastPH / 14) * 100;

  valorPh.textContent = lastPH;

  // 1. APLICACIÓN CLAVE: Mueve el marcador usando la variable CSS.
  phBar.style.setProperty('--ph-position', `${phPosition}%`);

  // 2. Asigna el valor al atributo para que el CSS ::after lo muestre
  phBar.setAttribute('data-ph-value', lastPH);

  if (lastPH < IDEAL_PH_MIN || lastPH > IDEAL_PH_MAX) {
    valorPh.className = 'ph-warning';
    phAlert.textContent = `El pH (${lastPH}) está fuera del rango óptimo (${IDEAL_PH_MIN}-${IDEAL_PH_MAX}).`;
    phAlert.classList.remove('hidden');
  } else {
    valorPh.className = 'ph-ok';
    phAlert.classList.add('hidden');
  }

  // --- C. Conductividad Eléctrica (CE) ---
  const valorCe = document.getElementById('valor-ce');
  const ceRing = document.getElementById('ce-ring');
  const ceAlert = document.getElementById('alert-ce');

  valorCe.textContent = `${lastCE} mS/cm`;

  // 1. Cálculo del llenado del anillo respecto a su rango simulado (1.0 = 0% fill, 3.0 = 100% fill)
  let ceFill = Math.min(
    100,
    Math.max(0, ((lastCE - MIN_CE_SIM) / TOTAL_CE_RANGE) * 100),
  );

  ceRing.style.background = `conic-gradient(#4CAF50 ${ceFill}%, #eee 0deg)`;

  // 2. CORRECCIÓN: Muestra el porcentaje de llenado del anillo en lugar del valor mS.
  document.getElementById('valor-ce-percent').textContent =
    `${ceFill.toFixed(0)}%`;

  if (lastCE < IDEAL_CE_MIN || lastCE > IDEAL_CE_MAX) {
    ceAlert.textContent = `La CE (${lastCE} mS/cm) está fuera del rango ideal (${IDEAL_CE_MIN}-${IDEAL_CE_MAX}).`;
    ceAlert.classList.remove('hidden');
  } else {
    ceAlert.classList.add('hidden');
  }

  // --- D. Temperatura ---
  const valorTemp = document.getElementById('valor-temp');
  const tempIcon = document.getElementById('valor-temp-icon');
  const tempAlert = document.getElementById('alert-temp');

  valorTemp.textContent = `${lastTemp} ºC`;
  tempIcon.classList.remove('hot', 'cold');

  if (lastTemp >= TEMP_CRITICAL) {
    tempIcon.classList.add('hot');
    tempAlert.textContent = `¡ALERTA! La temperatura del agua (${lastTemp} ºC) es demasiado alta.`;
    tempAlert.classList.remove('hidden');
  } else if (lastTemp < 23) {
    tempIcon.classList.add('cold');
    // Aquí se podría implementar una alerta de frío si fuera necesario.
  } else {
    tempAlert.classList.add('hidden');
  }
}

// --- 5. INICIALIZACIÓN DE GRÁFICOS (CHART.JS) ---

function createCharts() {
  // Si los gráficos ya existen, no los creamos de nuevo
  if (Object.keys(charts).length > 0) return;

  // --- Gráfico de Nivel de Agua ---
  charts.agua = new Chart(
    document.getElementById('graficoAgua').getContext('2d'),
    {
      type: 'line',
      data: {
        labels: simulatedData.labels,
        datasets: [
          {
            label: 'Nivel de Agua (%)',
            data: simulatedData.waterData,
            borderColor: '#2196f3',
            backgroundColor: 'rgba(33, 150, 243, 0.1)',
            fill: true,
            tension: 0.4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { min: 0, max: 100, title: { display: true, text: 'Nivel (%)' } },
        },
      },
    },
  );

  // --- Gráfico de pH ---
  charts.ph = new Chart(document.getElementById('graficoPH').getContext('2d'), {
    type: 'line',
    data: {
      labels: simulatedData.labels,
      datasets: [
        {
          label: 'Valor de pH',
          data: simulatedData.phData,
          borderColor: '#4CAF50',
          backgroundColor: 'rgba(76, 175, 80, 0.1)',
          fill: true,
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { min: 5, max: 8, title: { display: true, text: 'pH' } } },
    },
  });

  // --- Gráfico de CE ---
  charts.ce = new Chart(document.getElementById('graficoCE').getContext('2d'), {
    type: 'line',
    data: {
      labels: simulatedData.labels,
      datasets: [
        {
          label: 'Conductividad Eléctrica (mS/cm)',
          data: simulatedData.ceData,
          borderColor: '#FFC107', // Amarillo/Ámbar
          backgroundColor: 'rgba(255, 193, 7, 0.1)',
          fill: true,
          tension: 0.4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          min: MIN_CE_SIM,
          max: MAX_CE_SIM,
          title: { display: true, text: 'CE (mS/cm)' },
        },
      },
    },
  });

  // --- Gráfico de Temperatura ---
  charts.temp = new Chart(
    document.getElementById('graficoTemp').getContext('2d'),
    {
      type: 'line',
      data: {
        labels: simulatedData.labels,
        datasets: [
          {
            label: 'Temperatura del Agua (ºC)',
            data: simulatedData.tempData,
            borderColor: '#E91E63', // Rosa/Rojo
            backgroundColor: 'rgba(233, 30, 99, 0.1)',
            fill: true,
            tension: 0.4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            min: 20,
            max: 35,
            title: { display: true, text: 'Temperatura (ºC)' },
          },
        },
      },
    },
  );
}

// --- 6. EJECUCIÓN DEL PROTOTIPO ---
document.addEventListener('DOMContentLoaded', () => {
  // Aquí es donde se podría iniciar un loop de actualización si fuera necesario.
  // De momento, la inicialización de indicadores y gráficos se hace en switchToDashboard().
});
