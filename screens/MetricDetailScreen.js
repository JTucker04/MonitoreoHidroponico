import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import LineChartComponent from '../components/LineChartComponent';
import { COLORS, SIZES } from '../constants/theme';
import { useMonitoringData } from '../context/MonitoringContext';

import { useTheme } from '../context/ThemeContext';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform, StatusBar } from 'react-native';

const MetricDetailScreen = ({ route }) => {
    const navigation = useNavigation();
    const { colors, isDarkMode } = useTheme(); // Hook de tema
    const insets = useSafeAreaInsets();
    const safeTop = Math.max(insets.top, Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 0);

    const { title, currentValue, unit, color, gradientColors, icon, metricKey } = route.params;
    
    // ... existing logic ...
    const [timeRange, setTimeRange] = React.useState('recent');

    const { chartData } = useMonitoringData();
    const fullData = (metricKey && chartData && chartData[metricKey]) ? chartData[metricKey] : (route.params.data || { labels: [], data: [] });

    // ... memo and stats logic ...
    const displayedData = React.useMemo(() => {
        if (!fullData || !fullData.labels) return { labels: [], data: [] };
        const sliceCount = timeRange === 'recent' ? -10 : -50; 
        return {
            labels: fullData.labels.slice(sliceCount),
            data: fullData.data.slice(sliceCount)
        };
    }, [fullData, timeRange]);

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
                    
                    <LineChartComponent 
                        title="" 
                        data={displayedData} 
                        color={color} 
                        unit={unit} 
                        textColor={colors.textSecondary} 
                        backgroundColor={colors.cardBg}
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
