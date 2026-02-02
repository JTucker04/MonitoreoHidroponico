import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { subscribeToCurrentData, subscribeToHistoryData, generateSimulatedData, saveSimulatedData, populateFakeHistory, saveHistoricalRecord } from '../services/firebaseService';
import { db, firebaseConfig } from '../constants/firebaseConfig'; // IMPORTAMOS DB Y CONFIG
import { useNotifications } from './NotificationContext';
import { useSettings } from './SettingsContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHART_CACHE_KEY = 'CHART_DATA_CACHE';
const CURRENT_DATA_CACHE_KEY = 'CURRENT_DATA_CACHE';
const HISTORY_DATA_CACHE_KEY = 'HISTORY_DATA_CACHE';

const MonitoringContext = createContext();

export const MonitoringProvider = ({ children }) => {
    const { sendAlert } = useNotifications(); 
    const { settings } = useSettings(); 
    
    // Referencias para closures
    const settingsRef = useRef(settings);
    const sendAlertRef = useRef(sendAlert);

    useEffect(() => {
        settingsRef.current = settings;
        sendAlertRef.current = sendAlert;
    }, [settings, sendAlert]);

    const [currentData, setCurrentData] = useState({
        waterPercent: 0, waterLiters: 0, phValue: 0, ceValue: 0, tempValue: 0, humidityValue: 0
    });
    
    const [chartData, setChartData] = useState({
        water: { labels: [], data: [] },
        ph: { labels: [], data: [] },
        ce: { labels: [], data: [] },
        temp: { labels: [], data: [] },
        humidity: { labels: [], data: [] },
    });

    const [historyData, setHistoryData] = useState([]); // Array de objetos crudos para manipular


    const [loading, setLoading] = useState(true);
    const [connectionStatus, setConnectionStatus] = useState("Conectando...");
    
    // Referencias para evitar spam (Lógica de Estado/Latch)
    const activeAlerts = useRef({}); // Guarda 'true' si la alerta está activa actualmente
    const lastHistorySave = useRef(0); // Para controlar el guardado en historial (Auto-Save)

    // Lógica de Alertas Inteligentes
    const checkAlerts = (data) => {
        const currentSettings = settingsRef.current;
        if (!data || !currentSettings) return;

        // Helper: Solo envía alerta si NO estaba activa antes.
        // Se resetea automáticamente cuando la condición deja de cumplirse.
        const manageAlert = (condition, key, title, body, type) => {
            if (condition) {
                // Si la condición se cumple y NO estábamos en alerta -> ENVIAR
                if (!activeAlerts.current[key]) {
                    console.log(`🔔 Inicio de alerta: ${title}`);
                    sendAlertRef.current(title, body, type);
                    activeAlerts.current[key] = true;
                }
            } else {
                // Si la condición YA NO se cumple y estábamos en alerta -> RESETEAR
                if (activeAlerts.current[key]) {
                    console.log(`🟢 Fin de alerta: ${key} (Vuelta a la normalidad)`);
                    activeAlerts.current[key] = false;
                }
            }
        };

        // 1. Agua (Baja)
        manageAlert(
            data.waterPercent < currentSettings.waterMin,
            'waterLow',
            "💧 Nivel de Agua Crítico",
            `El tanque está al ${data.waterPercent}%. Rellene pronto. (<${currentSettings.waterMin}%)`,
            'danger'
        );
        
        // 2. pH (Fuera de Rango)
        manageAlert(
            data.phValue < currentSettings.phMin || data.phValue > currentSettings.phMax,
            'phBad',
            "⚠️ Alerta de pH",
            `El pH está fuera de rango: ${data.phValue} (Óptimo: ${currentSettings.phMin}-${currentSettings.phMax})`,
            'warning'
        );

        // 3. Temperatura (Crítica o Alta)
        // Prioridad: Si es crítica, ignora la "Alta" simple para no mandar doble
        const isTempCrit = data.tempValue < currentSettings.tempCriticalMin || data.tempValue > currentSettings.tempCriticalMax;
        const isTempHigh = !isTempCrit && (data.tempValue > currentSettings.tempMax);

        manageAlert(
            isTempCrit,
            'tempCrit',
            "🌡️ Alerta de Temperatura Crítica",
            `Temperatura peligrosa: ${data.tempValue}°C`,
            'danger'
        );
        
        manageAlert(
            isTempHigh,
            'tempHigh',
            "🌡️ Temperatura Alta",
            `El agua está caliente: ${data.tempValue}°C`,
            'warning'
        );

        // 4. Conductividad (Alta o Baja)
        manageAlert(
            data.ceValue > currentSettings.ceMax,
            'ceHigh',
            "⚡ Conductividad Alta",
            `La CE es alta: ${data.ceValue} mS/cm`,
            'danger'
        );

        manageAlert(
            data.ceValue < currentSettings.ceMin,
            'ceLow',
            "⚡ Conductividad Baja",
            `La CE es baja: ${data.ceValue} mS/cm`,
            'warning'
        );

        // 5. Humedad (Alta o Baja)
        manageAlert(
            data.humidityValue < currentSettings.humidityMin,
            'humLow',
            "💧 Humedad Baja",
            `Humedad baja: ${data.humidityValue}%`,
            'warning'
        );

        manageAlert(
            data.humidityValue > currentSettings.humidityMax,
            'humHigh',
            "💦 Humedad Alta",
            `Humedad alta: ${data.humidityValue}%`,
            'danger'
        );
        manageAlert(
            data.humidityValue > currentSettings.humidityMax,
            'humHigh',
            "💦 Humedad Alta",
            `Humedad alta: ${data.humidityValue}%`,
            'danger'
        );
    };

    // --- MONITOR DE DESCONEXIÓN (HEARTBEAT) ---
    useEffect(() => {
        // Chequear cada minuto si el último dato es muy viejo
        const heartbeatInterval = setInterval(() => {
            const lastTimestamp = currentData.timestamp;
            if (!lastTimestamp) return;

            const now = Date.now();
            const diffMinutes = (now - lastTimestamp) / 1000 / 60;
            const OFFLINE_THRESHOLD_MIN = 5; // Alerta si no hay datos en 5 min

            // Usamos la misma lógica de "ActiveAlerts" para no spammear
            const key = 'offlineCheck';
            const isOffline = diffMinutes > OFFLINE_THRESHOLD_MIN;

            if (isOffline) {
               if (!activeAlerts.current[key]) {
                   console.log(`⚠️ Alerta: ESP32 Desconectado (Hace ${diffMinutes.toFixed(1)} min)`);
                   sendAlertRef.current(
                       "⚠️ Sin Conexión con Sensores", 
                       `No se han recibido datos en ${Math.floor(diffMinutes)} minutos. Revisa el ESP32.`, 
                       'warning'
                   );
                   activeAlerts.current[key] = true;
                   setConnectionStatus("Esperando datos... ⏳");
               }
            } else {
                if (activeAlerts.current[key]) {
                    console.log("🟢 Conexión recuperada");
                    sendAlertRef.current(
                       "🟢 Conexión Recuperada", 
                       "El sistema de monitoreo está recibiendo datos nuevamente.", 
                       'success'
                   );
                   activeAlerts.current[key] = false;
                   setConnectionStatus("En línea 🟢");
                }
            }
        }, 60 * 1000); // Ejecutar cada 60 segundos

        return () => clearInterval(heartbeatInterval);
    }, [currentData.timestamp]); // Depende del timestamp actual para evaluar

    // Procesar Histórico
    const processHistoryData = (dataObj) => {
        console.log("[MonitoringContext] processHistoryData called");

        if (!dataObj) {
             console.log("[MonitoringContext] No dataObj in history!");
             return;
        }

        console.log("[MonitoringContext] Raw History Keys:", Object.keys(dataObj));
        
        const labels = [];
        const waterPts = [];
        const phPts = [];
        const cePts = [];
        const tempPts = [];
        const humidityPts = [];

        // Convertir objeto a array sorteado por timestamp
        const records = Object.values(dataObj).sort((a, b) => a.timestamp - b.timestamp);

        records.forEach(record => {
            const date = new Date(record.timestamp);
            const timeLabel = `${date.getHours()}:${date.getMinutes() < 10 ? '0' : ''}${date.getMinutes()}`;
            
            labels.push(timeLabel);
            waterPts.push(record.waterPercent || 0);
            phPts.push(record.phValue || 0);
            cePts.push(record.ceValue || 0);
            tempPts.push(record.tempValue || 0);
            humidityPts.push(record.humidityValue || 0);
        });

        // Guardar TODOS los puntos recibidos (la vista decide cuántos mostrar)
        console.log(`[MonitoringContext] Processed ${labels.length} history points.`);

        setHistoryData(records); // Persistir records ordenados para filtros

        setChartData({
            water: { labels: labels, data: waterPts },
            ph: { labels: labels, data: phPts },
            ce: { labels: labels, data: cePts },
            temp: { labels: labels, data: tempPts },
            humidity: { labels: labels, data: humidityPts },
        });
    };

    const triggerSimulation = async () => {
        // DESHABILITADO: Para evitar sobrescribir datos reales del ESP32
        // generateSimulatedData y saveSimulatedData ya no se deben usar en producción
        console.log("Simulación deshabilitada en modo producción");
        // alert("Simulación desactivada para ver datos reales");
    };    // ... (rest of the code)

    // ESTADO DE INICIALIZACIÓN: Esperar a cargar caché antes de renderizar app
    const [appIsReady, setAppIsReady] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const init = async () => {
            console.log("[MonitoringContext] Starting initialization...");
            setLoading(true); // Mostrar loading mientras cargamos caché

            // PRUEBA DE DIAGNÓSTICO HTTP (Bypass sockets)
            try {
                console.log("🔍 Probando acceso HTTP directo a Firebase...");
                const response = await fetch(`${firebaseConfig.databaseURL}/.json?shallow=true`);
                console.log("🔍 HTTP Status:", response.status);
                if (response.ok) {
                    console.log("✅ Acceso HTTP exitoso (Internet OK). El bloqueo es de WebSockets.");
                } else {
                    console.log("❌ Acceso HTTP fallido via fetch. Posible bloqueo de IP o DNS.");
                }
            } catch (err) {
                 console.log("❌ Error fatal en fetch HTTP:", err.message);
            }

            try {
                // 1. Cargar Caché
                const [cachedCurrent, cachedChart, cachedHistory] = await Promise.all([
                    AsyncStorage.getItem(CURRENT_DATA_CACHE_KEY),
                    AsyncStorage.getItem(CHART_CACHE_KEY),
                    AsyncStorage.getItem(HISTORY_DATA_CACHE_KEY)
                ]);

                if (isMounted) {
                    if (cachedCurrent) {
                        console.log("[MonitoringContext] CACHE HIT: Current Data");
                        setCurrentData(JSON.parse(cachedCurrent));
                    } else {
                        console.log("[MonitoringContext] CACHE MISS: Current Data");
                    }

                    if (cachedHistory) {
                         console.log("[MonitoringContext] CACHE HIT: History Data");
                         setHistoryData(JSON.parse(cachedHistory));
                    }

                    if (cachedChart) {
                        console.log("[MonitoringContext] CACHE HIT: Chart Data");
                        const parsedChart = JSON.parse(cachedChart);
                        // Merge with default structure to avoid missing keys (like humidity in old caches)
                        setChartData(prev => ({
                            ...prev,
                            ...parsedChart,
                            humidity: parsedChart.humidity || { labels: [], data: [] } 
                        }));
                    }
                }
            } catch (e) {
                console.warn("[MonitoringContext] Cache Load Error:", e);
            } finally {
                if (isMounted) {
                    setAppIsReady(true);
                    setLoading(false); // Ya tenemos datos (o 0s si no había caché), podemos mostrar UI
                }
            }
        };

        // Helper para actualizar gráficas en tiempo real
        const updateChartsWithNewData = (newData) => {
            if (!newData) return;
            
            const date = new Date(newData.timestamp);
            const timeLabel = `${date.getHours()}:${date.getMinutes() < 10 ? '0' : ''}${date.getMinutes()}`;
            
            setChartData(prev => {
                // Función helper para añadir punto y limitar longitud
                const addPoint = (prevLabels, prevData, newValue) => {
                    const newLabels = [...prevLabels, timeLabel];
                    const newDataPoints = [...prevData, newValue];
                    
                    // Limitar a los últimos 50 puntos (antes 20) para mejor visualización
                    if (newLabels.length > 50) {
                        return { labels: newLabels.slice(-50), data: newDataPoints.slice(-50) };
                    }
                    return { labels: newLabels, data: newDataPoints };
                };

                return {
                    water: addPoint(prev.water.labels, prev.water.data, newData.waterPercent),
                    ph: addPoint(prev.ph.labels, prev.ph.data, newData.phValue),
                    ce: addPoint(prev.ce.labels, prev.ce.data, newData.ceValue),
                    temp: addPoint(prev.temp.labels, prev.temp.data, newData.tempValue),
                    humidity: addPoint(prev.humidity.labels || [], prev.humidity.data || [], newData.humidityValue)
                };
            });
        };

        const handleCurrent = (data) => {
            if (isMounted && data) {
                console.log("🔥 [Context] Data recibida en handleCurrent:", data); // DEBUG LOG
                setCurrentData(data);
                
                // ACTUALIZAR GRÁFICAS EN TIEMPO REAL
                updateChartsWithNewData(data);

                // GUARDAR EN HISTORIAL (Cada 10 minutos para poblar gráficas extendidas)
                const now = Date.now();
                if (now - lastHistorySave.current > 10 * 60 * 1000) {
                    console.log("💾 Guardando punto en historial (Auto-Save)...");
                    saveHistoricalRecord(data).catch(e => console.warn("Error guardando historial:", e));
                    lastHistorySave.current = now;
                }

                // Si llega data real, actualizamos caché inmediatamente
                AsyncStorage.setItem(CURRENT_DATA_CACHE_KEY, JSON.stringify(data)).catch(e => console.error(e));
                setConnectionStatus("En línea 🟢");
                checkAlerts(data);
            }
        };

        const handleHistory = (data) => {
            if (isMounted && data) processHistoryData(data);
        };

        const handleError = (error) => {
            console.error("Firebase Error:", error);
            if (isMounted) setConnectionStatus("Error de conexión 🔴");
        };

        // MONITOREO DE CONEXIÓN Y FALLBACK HTTP
        const connectedRef = db.ref(".info/connected");
        
        let fallbackInterval = null;
        const startHttpFallback = () => {
            if (fallbackInterval) return;
            console.log("⚠️ [Fallback] Iniciando modo HTTP Polling (Red Restringida detectada)");
            setConnectionStatus("Modo HTTP (Lento) 🟠");
            
            const fetchDataHttp = async () => {
                try {
                    const response = await fetch(`${firebaseConfig.databaseURL}/sensores.json`);
                    if (response.ok) {
                        const data = await response.json();
                        if (data) {
                            // Mapeo seguro (DUPLICADO de firebaseService para consistencia en modo HTTP)
                            const formatVal = (val) => parseFloat(Number(val || 0).toFixed(2));
                            
                            // Lógica TDS -> CE (Conductividad)
                            // Escenario: El ESP32 puede mandar 'ceValue' o 'tds'.
                            // Si el valor es > 50, ASUMIMOS que es PPM (TDS) y no mS/cm (EC), 
                            // porque la EC en hidroponía raramente supera 5.0 (y el agua de mar es 50).
                            let rawCe = data.ceValue || data.tds || 0;
                            
                            if (rawCe > 50) {
                                // Es probable que sea TDS (ppm). Convertimos a EC (mS/cm).
                                // Factor estandar: EC = TDS / 500
                                rawCe = rawCe / 500;
                            }

                            const mappedData = {
                                waterPercent: data.waterPercent || 0,
                                waterLiters: data.waterLiters || 0,
                                phValue: formatVal(data.phValue),
                                ceValue: formatVal(rawCe),
                                tempValue: formatVal(data.tempValue),
                                humidityValue: data.humidityValue || 0,
                                timestamp: data.timestamp || Date.now()
                            };

                            console.log("🔄 [HTTP] Datos procesados:", mappedData);
                            handleCurrent(mappedData);
                        }
                    }
                } catch (e) {
                    console.warn("Fallback HTTP error:", e);
                }
            };

            fetchDataHttp(); // Primera llamada inmediata
            fallbackInterval = setInterval(fetchDataHttp, 3000); // Repetir cada 3s
        };

        const stopFallback = () => {
            if (fallbackInterval) {
                console.log("🟢 [Fallback] Deteniendo modo HTTP (Socket recuperado)");
                clearInterval(fallbackInterval);
                fallbackInterval = null;
            }
        };

        // Temporizador para decidir si activar fallback
        let connectionTimeout = setTimeout(() => {
            console.log("⏳ [Timeout] Websocket tardó mucho. Activando Fallback HTTP...");
            startHttpFallback();
        }, 5000); // Si en 5s no conecta, activar HTTP

        connectedRef.on("value", (snap) => {
            if (snap.val() === true) {
                console.log("🔥 [Context] Firebase Connected (WebSocket OK)!");
                setConnectionStatus("En línea 🟢"); // Cambiado texto para ser consistentes
                clearTimeout(connectionTimeout); // Cancelar timeout
                stopFallback(); // Si logramos conectar por socket, paramos el HTTP
            } else {
                console.log("🔥 [Context] Firebase Disconnected per .info/connected");
                // Si se desconecta, reiniciamos el timeout para volver a intentar fallback si no vuelve pronto
                // (Opcional: podriamos activar fallback inmediatamente si ya estabamos conectados)
            }
        });

        // Iniciar
        init();

        // Suscribirse a Firebase (En paralelo)
        const unsubscribeCurrent = subscribeToCurrentData(handleCurrent, handleError);
        const unsubscribeHistory = subscribeToHistoryData(handleHistory, handleError);

        return () => {
             isMounted = false;
             unsubscribeCurrent();
             unsubscribeHistory();
        };
    }, []);

    // Persistencia separada para ChartData (ya que cambia menos frecuente/mas complejo)
    useEffect(() => {
        if (chartData.water.labels.length > 0) {
             AsyncStorage.setItem(CHART_CACHE_KEY, JSON.stringify(chartData)).catch(e => console.warn(e));
        }
    }, [chartData]);

    useEffect(() => {
        if (historyData.length > 0) {
            AsyncStorage.setItem(HISTORY_DATA_CACHE_KEY, JSON.stringify(historyData)).catch(e => console.warn(e));
        }
    }, [historyData]);

    // Renderizar null hasta que la caché inicial se haya intentado leer
    // Esto evita que la UI "parpadee" con 0s y luego muestre los datos.
    if (!appIsReady) {
        return null; // O un <SplashScreen />
    }

    return (
        <MonitoringContext.Provider value={{
            currentData,
            chartData,
            historyData, // Recurperado
            loading, 
            connectionStatus,
            triggerSimulation
        }}>
            {children}
        </MonitoringContext.Provider>
    );
};

export const useMonitoringData = () => {
    const context = useContext(MonitoringContext);
    if (!context) {
        throw new Error('useMonitoringData must be used within a MonitoringProvider');
    }
    return context;
};
