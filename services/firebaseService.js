import { db } from '../constants/firebaseConfig';

// Referencias a la base de datos
// Referencias a la base de datos
const currentRef = db.ref('sensores');
// Mantener historial separado si la ESP32 no lo llena, la app puede ir guardando snapshots si modificamos el backend, 
// o simplemente leemos 'sensores' que parece ser solo el estado actual.
const historyRef = db.ref('historicalData');

/**
 * Suscribe a cambios en Current Data ('sensores')
 * @param {function} callback - Función a ejecutar con los datos
 * @param {function} onError - Manejo de errores
 * @returns {function} Función para desuscribirse
 */
export const subscribeToCurrentData = (callback, onError) => {
    const handleData = (snapshot) => {
        const data = snapshot.val();
        if (data) {
            // Mapeo seguro para evitar crashes si faltan campos
            // Redondeamos a 2 decimales para mejor visualización
            // Usamos String para evitar que 26.80 se vuelva 26.8 si se prefiere consistencia visual
            const formatVal = (val) => parseFloat(Number(val || 0).toFixed(2));

            // Lógica TDS -> CE (Conductividad)
            let rawCe = data.ceValue || data.tds || 0;
            
            // Si el valor es > 50, ASUMIMOS que es PPM (TDS) y convertimos a EC
            if (rawCe > 50) {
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
            callback(mappedData);
        }
    };
    currentRef.on('value', handleData, onError);
    return () => currentRef.off('value', handleData);
};

/**
 * Suscribe a cambios en Historical Data (Últimos 10)
 * @param {function} callback - Función a ejecutar con los datos
 * @param {function} onError - Manejo de errores
 * @returns {function} Función para desuscribirse
 */
export const subscribeToHistoryData = (callback, onError) => {
    // Limitamos a los últimos 2000 para garantizar que cargue días anteriores si hay muchos datos
    // 50 era muy poco si generamos datos cada segundo en pruebas.
    const query = historyRef.limitToLast(2000);
    const handleData = (snapshot) => {
        const data = snapshot.val();
        console.log(`[firebaseService] History event received. Data exists? ${!!data}`);
        if (data) callback(data);
        else console.log("[firebaseService] History data is null");
    };
    query.on('value', handleData, onError);
    return () => query.off('value', handleData);
};

/**
 * SIMULACIÓN DE DATOS (Feature solicitada)
 * Inyecta datos aleatorios en Firebase para demostración.
 */
/**
 * Genera datos simulados localmente (Síncrono)
 */
/**
 * Genera datos simulados localmente (Síncrono)
 * @param {number} hourOffset - Horas hacia atrás (opcional)
 */
export const generateSimulatedData = (hourOffset = 0) => {
    // 1. Decidir si simular un estado crítico (25% de probabilidad)
    const isCritical = Math.random() < 0.25;

    let nuevoWaterPercent, nuevoPH, nuevoCE, nuevaTemp, nuevaHumidity;

    if (isCritical) {
        // Generar valores locos para probar alertas
        nuevoWaterPercent = Math.floor(Math.random() * 30); // 0 - 30% (Alerta < 20%)
        // pH: O muy ácido (<5.0) o muy alcalino (>7.5)
        nuevoPH = Math.random() > 0.5 ? 
            parseFloat((Math.random() * (4.5 - 3.0) + 3.0).toFixed(1)) : 
            parseFloat((Math.random() * (9.0 - 7.5) + 7.5).toFixed(1));
        
        nuevoCE = parseFloat((Math.random() * (4.0 - 2.8) + 2.8).toFixed(1)); // > 3.0 es alto
        nuevaTemp = Math.floor(Math.random() * (35 - 5) + 5); // 5-35°C (Alerta <10 o >28)
        nuevaHumidity = Math.floor(Math.random() * (95 - 20) + 20); // Random humidity
    } else {
        // Valores normales/óptimos
        nuevoWaterPercent = Math.floor(Math.random() * (90 - 60) + 60); 
        nuevoPH = parseFloat((Math.random() * (7.0 - 5.8) + 5.8).toFixed(1)); 
        nuevoCE = parseFloat((Math.random() * (2.2 - 1.2) + 1.2).toFixed(1)); 
        nuevaTemp = Math.floor(Math.random() * (26 - 21) + 21);
        nuevaHumidity = Math.floor(Math.random() * (80 - 40) + 40); // 40-80% Optimal
    }

    const nuevoWaterLiters = Math.floor((nuevoWaterPercent / 100) * 50);
    
    // Calcular timestamp: Ahora menos Offset en horas
    const timestamp = Date.now() - (hourOffset * 60 * 60 * 1000);

    return {
        waterPercent: nuevoWaterPercent,
        waterLiters: nuevoWaterLiters,
        phValue: nuevoPH,
        ceValue: nuevoCE,
        tempValue: nuevaTemp,
        humidityValue: nuevaHumidity,
        timestamp: timestamp
    };
};

// Helper para poblar historial pasado (DEBUG ONLY)
export const populateFakeHistory = async () => {
    console.log("Generando historial falso para pruebas...");
    const updates = {};
    const historyKey = historyRef.key;
    
    // Generar 24 puntos para AYER (uno cada hora)
    for (let i = 0; i < 24; i++) {
        const data = generateSimulatedData(24 + i); // 24h atrás + i horas
        await historyRef.push(data);
    }
    console.log("Historial falso inyectado.");
};

/**
 * Guarda datos simulados en Firebase (Asíncrono)
 */
export const saveSimulatedData = async (datosSimulados) => {
    await currentRef.set(datosSimulados);
    await historyRef.push(datosSimulados);
};

// Guardar solo en historial (para no afectar 'current')
export const saveHistoricalRecord = async (data) => {
    await historyRef.push(data);
};

export const simulateSensorReading = async () => {
    const data = generateSimulatedData();
    await saveSimulatedData(data);
    return data;
};

// --- NOTIFICACIONES (Por Usuario) ---
const getNotificationsRef = (userId) => db.ref(`users/${userId}/notifications`);

/**
 * Guarda una nueva notificación en el historial del usuario
 * @param {string} userId
 * @param {object} notification {id, title, body, timestamp, type, read}
 */
export const saveNotification = async (userId, notification) => {
    if (!userId) return;
    try {
        const userNotifsRef = getNotificationsRef(userId);
        // Usamos el ID de la notificación como clave para evitar duplicados si fuese necesario
        await userNotifsRef.child(notification.id).set(notification);
    } catch (error) {
        console.error("Error saving notification to Firebase:", error);
    }
};

/**
 * Suscribe a las notificaciones de un usuario
 * @param {string} userId
 * @param {function} callback (array de notificaciones)
 */
export const subscribeToNotifications = (userId, callback, onError) => {
    if (!userId) return () => {};
    
    // Simplificación: Ordenar por clave (que ya incluye timestamp) es más robusto sin índices
    const ref = getNotificationsRef(userId).limitToLast(50);
    
    const handleData = (snapshot) => {
        const data = snapshot.val();
        if (!data) {
            callback([]);
            return;
        }
        
        // Convertir objeto a array y ordenar descendente (más nuevo primero)
        // Nota: Firebase devuelve objetos ordenados por clave en snapshot.forEach, 
        // pero snapshot.val() es un objeto JS sin orden garantizado.
        // Sin embargo, podemos ordenar en cliente por el ID o timestamp.
        const parsed = Object.values(data).sort((a, b) => b.timestamp - a.timestamp);
        callback(parsed);
    };

    ref.on('value', handleData, onError);
    return () => ref.off('value', handleData);
};

/**
 * Borra todas las notificaciones de un usuario
 */
export const clearNotifications = async (userId) => {
    if (!userId) return;
    try {
        await getNotificationsRef(userId).remove();
    } catch (error) {
        console.error("Error clearing notifications:", error);
    }
};

/**
 * Marca todas como leídas
 */
export const markNotificationsRead = async (userId, notifications) => {
    if (!userId || !notifications.length) return;
    
    const updates = {};
    notifications.forEach(n => {
        if (!n.read) {
            updates[`users/${userId}/notifications/${n.id}/read`] = true;
        }
    });

    if (Object.keys(updates).length > 0) {
        await db.ref().update(updates);
    }
};
