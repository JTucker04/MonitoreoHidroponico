import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import LineChartComponent from '../components/LineChartComponent';
import { COLORS, SIZES } from '../constants/theme';
import { useMonitoringData } from '../context/MonitoringContext';

import { useTheme } from '../context/ThemeContext';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform, StatusBar } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

const MetricDetailScreen = ({ route }) => {
    const navigation = useNavigation();
    const { colors, isDarkMode } = useTheme(); // Hook de tema
    const insets = useSafeAreaInsets();
    const safeTop = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 0);

    const { title, currentValue, unit, color, gradientColors, icon, metricKey, minMax } = route.params;
    
    // ... existing logic ...
    const [timeRange, setTimeRange] = React.useState('recent');

    const [selectedDate, setSelectedDate] = React.useState(new Date());
    const [showDatePicker, setShowDatePicker] = React.useState(false);

    const onDateChange = (event, date) => {
        setShowDatePicker(false);
        if (date) {
            if (date > new Date()) return; 
            setSelectedDate(date);
        }
    };

    const { chartData, historyData } = useMonitoringData(); // Acceder a data cruda
    
    // PRIORIDAD ABSOLUTA: Usar datos del contexto (Live). 
    // Fallback a params solo si el contexto está vacío (ej. primera carga) o si no hay key.
    const fullData = (metricKey && chartData && chartData[metricKey] && chartData[metricKey].labels.length > 0) 
        ? chartData[metricKey] 
        : (route.params.data || { labels: [], data: [] });

    console.log(`[MetricDetail] Renderizando ${metricKey}. Puntos Live: ${chartData?.[metricKey]?.labels?.length}, Puntos Route: ${route.params.data?.labels?.length}`);

    // Helper para formatear fecha visual
    const formatDate = (date) => {
        return date.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
    };

    // Helper para cambiar día (Limitado a no superar hoy)
    const changeDate = (days) => {
        const newDate = new Date(selectedDate);
        newDate.setDate(newDate.getDate() + days);
        
        // Evitar fechas futuras
        if (newDate > new Date()) return;
        
        setSelectedDate(newDate);
    };

    // ... memo and stats logic ...
    const displayedData = React.useMemo(() => {
        // MODO RECIENTE: Últimos 6 puntos
        if (timeRange === 'recent') {
             if (!fullData || !fullData.labels) return { labels: [], data: [] };
             return {
                labels: fullData.labels.slice(-6),
                data: fullData.data.slice(-6)
            };
        }
        
        // MODO POR DÍA (EXTENDIDO)
        if (timeRange === 'full') {
            const isToday = selectedDate.toDateString() === new Date().toDateString();
            
            // 1. Buscar en historyData (La fuente de verdad para histórico)
            if (historyData && historyData.length > 0) {
                const startOfDay = new Date(selectedDate); 
                startOfDay.setHours(0,0,0,0);
                
                const endOfDay = new Date(selectedDate);
                endOfDay.setHours(23,59,59,999);

                // Filtrar records del día seleccionado
                const dayRecords = historyData.filter(r => r.timestamp >= startOfDay.getTime() && r.timestamp <= endOfDay.getTime());
                
                if (dayRecords.length > 0) {
                    // Mapear a formato de gráfica
                    const labels = [];
                    const data = [];
                    dayRecords.forEach(r => {
                        const d = new Date(r.timestamp);
                        const timeLabel = `${d.getHours()}:${d.getMinutes() < 10 ? '0' : ''}${d.getMinutes()}`;
                        labels.push(timeLabel);
                        
                        let val = 0;
                        if (metricKey === 'water') val = r.waterPercent;
                        else if (metricKey === 'ph') val = r.phValue;
                        else if (metricKey === 'ce') val = r.ceValue;
                        else if (metricKey === 'temp') val = r.tempValue;
                        else if (metricKey === 'humidity') val = r.humidityValue;
                        
                        data.push(val || 0);
                    });
                    return { labels, data };
                }
            }

            // 2. Fallback mejorado: Usar chartData PERO filtrar para que solo sean datos de HOY
            // Si usamos "live data" (chartData), debemos asegurarnos de no mezclar cosas de ayer si la app lleva abierta mucho tiempo
            if (isToday && fullData && fullData.labels && fullData.labels.length > 0) {
                 // Como chartData.labels son strings HH:MM, no tienen fecha. 
                 // Asumimos que chartData se resetea o gestiona en contexto. 
                 // Pero para ser seguros, si es hoy, mostramos pero solo si coincide. 
                 // O simplemente mostramos los últimos 50 puntos asumiendo que son recientes.
                 
                 // FIX: Para visualización correcta de "HOY", confiamos en que chartData es lo reciente.
                 return {
                    labels: fullData.labels.slice(-50), 
                    data: fullData.data.slice(-50)
                };
            }

            // 3. Retornar vacío si no cumple nada
            return { labels: [], data: [] };
        }

        return { labels: [], data: [] };
    }, [fullData, timeRange, historyData, selectedDate, metricKey]);

    const calculateStats = () => {
        if (!displayedData || displayedData.data.length === 0) return { min: 0, max: 0, avg: 0 };
        const values = displayedData.data; 
        const min = Math.min(...values).toFixed(1);
        const max = Math.max(...values).toFixed(1);
        const sum = values.reduce((a, b) => a + b, 0);
        const avg = (sum / values.length).toFixed(1);
        return { min, max, avg };
    };

    const stats = calculateStats();

    // Dynamic Styles based on theme
    const containerStyle = { backgroundColor: colors.background };
    const cardStyle = { backgroundColor: colors.cardBg, shadowColor: isDarkMode ? "#000" : "#000" };
    const textPrimary = { color: colors.textPrimary };
    const textSecondary = { color: colors.textSecondary };
    const selectorBg = { backgroundColor: isDarkMode ? '#333' : '#e0e0e0' };
    const selectorActive = { backgroundColor: isDarkMode ? '#555' : 'white' };
    const selectorTextActive = { color: isDarkMode ? 'white' : COLORS.primary };

    return (
        <ScrollView style={[styles.container, containerStyle]}>
            <LinearGradient colors={gradientColors} style={[styles.header]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backButton]}>
                    <Ionicons name="arrow-back" size={24} color="white" />
                </TouchableOpacity>
                <View style={styles.headerContent}>
                    <Ionicons name={icon} size={40} color="white" />
                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.mainValue}>{currentValue} {unit}</Text>
                </View>
            </LinearGradient>

            <View style={styles.content}>
                
                {/* Selector de Rango */}
                <View style={[styles.rangeSelector, selectorBg]}>
                    <TouchableOpacity 
                        style={[styles.rangeBtn, timeRange === 'recent' && selectorActive]}
                        onPress={() => setTimeRange('recent')}
                    >
                        <Text style={[styles.rangeText, timeRange === 'recent' && selectorTextActive]}>Reciente</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.rangeBtn, timeRange === 'full' && selectorActive]}
                        onPress={() => setTimeRange('full')}
                    >
                        <Text style={[styles.rangeText, timeRange === 'full' && selectorTextActive]}>Extendido</Text>
                    </TouchableOpacity>
                </View>


                {/* Selector de Fecha (Solo en Extendido) */}
                {timeRange === 'full' && (
                    <View style={[styles.dateSelector, cardStyle]}>
                        <TouchableOpacity onPress={() => changeDate(-1)} style={styles.dateArrow}>
                            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                            style={styles.dateDisplay} 
                            onPress={() => setShowDatePicker(true)} // Abrir calendario
                        >
                            <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} style={{marginRight: 8}} />
                            <Text style={[styles.dateText, { color: colors.textPrimary }]}>{formatDate(selectedDate)}</Text>
                        </TouchableOpacity>

                        <TouchableOpacity 
                            onPress={() => changeDate(1)} 
                            style={[styles.dateArrow, { opacity: selectedDate.toDateString() === new Date().toDateString() ? 0.3 : 1 }]}
                            disabled={selectedDate.toDateString() === new Date().toDateString()}
                        >
                             <Ionicons name="chevron-forward" size={24} color={colors.textPrimary} />
                        </TouchableOpacity>

                        {(showDatePicker && Platform.OS === 'android') && (
                            <DateTimePicker
                                value={selectedDate}
                                mode="date"
                                display="default"
                                maximumDate={new Date()} 
                                onChange={onDateChange}
                            />
                        )}

                        {/* Modal personalizado para iOS para centrar el calendario */}
                        {(showDatePicker && Platform.OS === 'ios') && (
                            <Modal
                                transparent={true}
                                animationType="fade"
                                visible={showDatePicker}
                                onRequestClose={() => setShowDatePicker(false)}
                            >
                                <View style={styles.modalOverlay}>
                                    <View style={[styles.modalContent, { backgroundColor: isDarkMode ? '#222' : 'white' }]}>
                                        <DateTimePicker
                                            value={selectedDate}
                                            mode="date"
                                            display="inline" // Calendario completo
                                            maximumDate={new Date()} 
                                            onChange={onDateChange}
                                            themeVariant={isDarkMode ? 'dark' : 'light'}
                                            style={{ width: 300, height: 300 }}
                                        />
                                        <TouchableOpacity 
                                            onPress={() => setShowDatePicker(false)}
                                            style={{ marginTop: 10, padding: 10, alignSelf: 'center' }}
                                        >
                                            <Text style={{ color: COLORS.primary, fontWeight: 'bold', fontSize: 16 }}>Cerrar</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </Modal>
                        )}
                    </View>
                )}

                <View style={[styles.statsContainer, cardStyle]}>
                    <View style={styles.statItem}>
                        <Text style={[styles.statLabel, textSecondary]}>Mínimo</Text>
                        <Text style={[styles.statValue, textPrimary]}>{stats.min}</Text>
                    </View>
                    <View style={[styles.statItem, styles.statBorder, { borderColor: isDarkMode ? '#444' : '#eee' }]}>
                        <Text style={[styles.statLabel, textSecondary]}>Promedio</Text>
                        <Text style={[styles.statValue, textPrimary]}>{stats.avg}</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={[styles.statLabel, textSecondary]}>Máximo</Text>
                        <Text style={[styles.statValue, textPrimary]}>{stats.max}</Text>
                    </View>
                </View>

                <View style={[styles.chartWrapper, cardStyle]}>
                    <Text style={[styles.sectionTitle, textSecondary]}>
                        {timeRange === 'recent' ? 'Últimos Puntos' : 'Historial Completo'}
                    </Text>
                    
                    {displayedData.labels.length > 0 ? (
                        <LineChartComponent 
                            title="" 
                            data={displayedData} 
                            color={color} 
                            unit={unit} 
                            textColor={colors.textSecondary} 
                            backgroundColor={colors.cardBg}
                            scrollable={timeRange === 'full'}
                            minMax={minMax} // Pasamos el rango forzado (si existe)
                        />
                    ) : (
                        <View style={{ padding: 20, alignItems: 'center', height: 220, justifyContent: 'center' }}>
                            <Ionicons name="stats-chart-outline" size={48} color={colors.textSecondary} style={{ opacity: 0.5, marginBottom: 10 }} />
                            <Text style={{ color: colors.textSecondary, textAlign: 'center' }}>No hay datos registrados para este día.</Text>
                        </View>
                    )}
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    // Nuevos estilos para el selector
    rangeSelector: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginVertical: 15,
        backgroundColor: '#e0e0e0',
        borderRadius: 20,
        padding: 3,
        marginHorizontal: 50
    },
    rangeBtn: {
        paddingVertical: 6,
        paddingHorizontal: 20,
        borderRadius: 18,
        flex: 1,
        alignItems: 'center'
    },
    rangeBtnActive: {
        backgroundColor: 'white',
        elevation: 2
    },
    rangeText: {
        color: '#666',
        fontWeight: '600',
        fontSize: 13
    },
    rangeTextActive: {
        color: COLORS.primary,
        fontWeight: 'bold'
    },
    dateSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginHorizontal: 40,
        marginBottom: 20,
        backgroundColor: 'white',
        borderRadius: 15,
        padding: 5,
        elevation: 2
    },
    dateArrow: {
        padding: 10,
    },
    dateDisplay: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    dateText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.primary,
        textTransform: 'capitalize'
    },
    // ... rest of styles
    header: {
        paddingTop: 60,
        paddingBottom: 40,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        alignItems: 'center',
    },
    backButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        padding: 10,
        zIndex: 10,
    },
    headerContent: {
        alignItems: 'center',
    },
    title: {
        fontSize: SIZES.h2,
        fontWeight: 'bold',
        color: 'white',
        marginTop: 10,
        marginBottom: 5,
    },
    mainValue: {
        fontSize: 48,
        fontWeight: 'bold',
        color: 'white',
    },
    content: {
        marginTop: -30,
        paddingHorizontal: SIZES.padding,
    },
    statsContainer: {
        flexDirection: 'row',
        backgroundColor: 'white',
        borderRadius: SIZES.radius,
        padding: 20,
        marginBottom: 20,
        elevation: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        justifyContent: 'space-between',
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statBorder: {
        borderLeftWidth: 1,
        borderRightWidth: 1,
        borderColor: '#eee',
    },
    statLabel: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginBottom: 5,
    },
    statValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.textPrimary,
    },
    chartWrapper: {
        backgroundColor: 'white',
        borderRadius: SIZES.radius,
        padding: 10,
        elevation: 3,
    },
    sectionTitle: {
        fontSize: SIZES.h3,
        fontWeight: 'bold',
        color: COLORS.secondary,
        marginVertical: 10,
        marginLeft: 10,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '90%',
        borderRadius: 20,
        padding: 20,
        alignItems: 'center',
        elevation: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    }
});

export default MetricDetailScreen;
