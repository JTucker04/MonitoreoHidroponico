import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { subscribeToCurrentData, subscribeToHistoryData, generateSimulatedData, saveSimulatedData, populateFakeHistory, saveHistoricalRecord } from '../services/firebaseService';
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
    
    // Lógica de Alertas
    const checkAlerts = (data) => {
        const currentSettings = settingsRef.current;
        if (!data || !currentSettings) return;

        // Alerta Agua Baja
        if (data.waterPercent < currentSettings.waterMin) {
            sendAlertRef.current("💧 Nivel de Agua Crítico", `El tanque está al ${data.waterPercent}%. Rellene pronto. (<${currentSettings.waterMin}%)`, 'danger');
        }
        
        // Alerta pH
        if (data.phValue < currentSettings.phMin || data.phValue > currentSettings.phMax) {
            sendAlertRef.current("⚠️ Alerta de pH", `El pH está fuera de rango: ${data.phValue} (Óptimo: ${currentSettings.phMin}-${currentSettings.phMax})`, 'warning');
        }

        // Alerta Temperatura
        if (data.tempValue < currentSettings.tempCriticalMin || data.tempValue > currentSettings.tempCriticalMax) {
            sendAlertRef.current("🌡️ Alerta de Temperatura", `Temperatura crítica del agua: ${data.tempValue}°C`, 'danger');
        } else if (data.tempValue > currentSettings.tempMax) {
            sendAlertRef.current("🌡️ Temperatura Alta", `El agua está calentándose: ${data.tempValue}°C (>${currentSettings.tempMax}°C)`, 'warning');
        }

        // Alerta Conductividad
        if (data.ceValue > currentSettings.ceMax) {
            sendAlertRef.current("⚡ Conductividad Alta", `La CE está muy alta: ${data.ceValue} mS/cm (>${currentSettings.ceMax})`, 'danger');
        } else if (data.ceValue < currentSettings.ceMin) {
             sendAlertRef.current("⚡ Conductividad Baja", `La CE está baja: ${data.ceValue} mS/cm (<${currentSettings.ceMin})`, 'warning');
        }

        // Alerta Humedad
        if (data.humidityValue < currentSettings.humidityMin) {
            sendAlertRef.current("💧 Humedad Baja", `La humedad relativa es baja: ${data.humidityValue}% (<${currentSettings.humidityMin}%)`, 'warning');
        } else if (data.humidityValue > currentSettings.humidityMax) {
            sendAlertRef.current("💦 Humedad Alta", `Exceso de humedad: ${data.humidityValue}% (>${currentSettings.humidityMax}%)`, 'danger');
        }
    };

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
        try {
            // 1. GENERAR (Instantáneo, sin red)
            const newData = generateSimulatedData();
            
            console.log("Simulación local generada. Actualizando UI...");
            
            // 2. ACTUALIZAR UI (Instantáneo)
            setCurrentData(newData);
            
            const date = new Date(newData.timestamp);
            const timeLabel = `${date.getHours()}:${date.getMinutes() < 10 ? '0' : ''}${date.getMinutes()}`;
            
            setChartData(prev => ({
                water: { labels: [...prev.water.labels, timeLabel], data: [...prev.water.data, newData.waterPercent] },
                ph: { labels: [...prev.ph.labels, timeLabel], data: [...prev.ph.data, newData.phValue] },
                ce: { labels: [...prev.ce.labels, timeLabel], data: [...prev.ce.data, newData.ceValue] },
                temp: { labels: [...prev.temp.labels, timeLabel], data: [...prev.temp.data, newData.tempValue] },
                humidity: { labels: [...prev.humidity.labels || [], timeLabel], data: [...prev.humidity.data || [], newData.humidityValue] },
            }));

            // ALSO Update History Data for filtering consistency
            setHistoryData(prev => [...prev, newData]);

            checkAlerts(newData);

            // 3. GUARDAR EN NUBE (Segundo plano)
            try {
                await saveSimulatedData(newData);
                console.log("Datos sincronizados con la nube.");
            } catch (netErr) {
                console.warn("Fallo al guardar en nube (Offline?), pero la app sigue funcionando localmente.", netErr);
            }

        } catch (error) {
            console.error(error);
        }
    };    // ... (rest of the code)

    // ESTADO DE INICIALIZACIÓN: Esperar a cargar caché antes de renderizar app
    const [appIsReady, setAppIsReady] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const init = async () => {
            console.log("[MonitoringContext] Starting initialization...");
            setLoading(true); // Mostrar loading mientras cargamos caché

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

        const handleCurrent = (data) => {
            if (isMounted && data) {
                setCurrentData(data);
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
