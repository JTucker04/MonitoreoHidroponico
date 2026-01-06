import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import LineChartComponent from '../components/LineChartComponent';
import { COLORS, SIZES } from '../constants/theme';
import { useMonitoringData } from '../context/MonitoringContext';

const MetricDetailScreen = ({ route }) => {
    const navigation = useNavigation();
    const { title, currentValue, unit, color, gradientColors, icon, metricKey } = route.params;
    
    const [timeRange, setTimeRange] = React.useState('recent'); // 'recent' (10) vs 'full' (50)

    // Obtener datos vivos del contexto
    const { chartData } = useMonitoringData();
    // Seleccionar info específica
    const fullData = (metricKey && chartData && chartData[metricKey]) ? chartData[metricKey] : (route.params.data || { labels: [], data: [] });

    console.log(`[MetricDetail] Key: ${metricKey}, Points: ${fullData?.labels?.length}`);

    // Filtrar datos según rango seleccionado
    const displayedData = React.useMemo(() => {
        if (!fullData || !fullData.labels) return { labels: [], data: [] };
        const sliceCount = timeRange === 'recent' ? -10 : -50; // Últimos 10 o Todo
        return {
            labels: fullData.labels.slice(sliceCount),
            data: fullData.data.slice(sliceCount)
        };
    }, [fullData, timeRange]);

    // Calcular estadísticas (sobre los datos mostrados)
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

    return (
        <ScrollView style={styles.container}>
            <LinearGradient colors={gradientColors} style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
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
                <View style={styles.rangeSelector}>
                    <TouchableOpacity 
                        style={[styles.rangeBtn, timeRange === 'recent' && styles.rangeBtnActive]}
                        onPress={() => setTimeRange('recent')}
                    >
                        <Text style={[styles.rangeText, timeRange === 'recent' && styles.rangeTextActive]}>Reciente</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[styles.rangeBtn, timeRange === 'full' && styles.rangeBtnActive]}
                        onPress={() => setTimeRange('full')}
                    >
                        <Text style={[styles.rangeText, timeRange === 'full' && styles.rangeTextActive]}>Extendido</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>Mínimo</Text>
                        <Text style={styles.statValue}>{stats.min}</Text>
                    </View>
                    <View style={[styles.statItem, styles.statBorder]}>
                        <Text style={styles.statLabel}>Promedio</Text>
                        <Text style={styles.statValue}>{stats.avg}</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>Máximo</Text>
                        <Text style={styles.statValue}>{stats.max}</Text>
                    </View>
                </View>

                <View style={styles.chartWrapper}>
                    <Text style={styles.sectionTitle}>
                        {timeRange === 'recent' ? 'Últimos Puntos' : 'Historial Completo'}
                    </Text>
                    
                    {/* DEBUG REMOVED */}

                    <LineChartComponent 
                        title="" 
                        data={displayedData} 
                        color={color} 
                        unit={unit} 
                    />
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
});

export default MetricDetailScreen;
