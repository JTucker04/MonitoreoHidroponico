import React from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { LineChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

const LineChartComponent = ({ title, data, color, unit, textColor = '#333', backgroundColor = '#fff', scrollable = false }) => {
    // Manejo de datos vacíos para evitar errores
    if (!data || !data.labels || data.labels.length === 0) {
        return (
            <View style={[styles.chartContainer, { backgroundColor }]}>
                <Text style={[styles.chartTitle, { color: textColor }]}>{title}</Text>
                <Text style={{textAlign: 'center', padding: 20, color: textColor, opacity: 0.6 }}>Cargando historial...</Text>
            </View>
        );
    }

    // Si es estático (Reciente), ocultamos algunas etiquetas X para que no se amontonen
    const displayLabels = data.labels.map((label, index) => {
        if (scrollable) return label; // En scrollable mostramos todas
        // En estático, priorizamos el ÚLTIMO dato (index == length-1) y vamos alternando hacia atrás
        // (total - 1 - index) % 2 === 0 asegura que el último siempre sea par (0) y se muestre
        return (data.labels.length - 1 - index) % 2 === 0 ? label : ''; 
    });

    const chartData = {
        labels: displayLabels,
        datasets: [
            {
                data: data.data,
                color: (opacity = 1) => color, 
                strokeWidth: 2 
            }
        ]
    };
    
    const chartConfig = {
        backgroundGradientFrom: backgroundColor,
        backgroundGradientTo: backgroundColor,
        decimalPlaces: 1, 
        color: (opacity = 1) => textColor === '#333' ? `rgba(0, 0, 0, ${opacity})` : `rgba(255, 255, 255, ${opacity})`, // Adaptar color de lineas guía
        labelColor: (opacity = 1) => textColor,
        propsForDots: {
            r: '3',
            strokeWidth: '1',
            stroke: color
        },
        yAxisSuffix: unit ? ` ${unit}` : '',
    };

    // Calcular rango para etiquetas fijas
    const values = data.data;
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    const range = maxVal - minVal || 10; // Evitar división por cero
    
    // Generar 4 segmentos visuales
    const segments = 4;
    const yLabels = [];
    for (let i = segments; i >= 0; i--) {
        const val = minVal + (range * (i / segments));
        yLabels.push(val.toFixed(1));
    }

    // Ref para el scroll
    const scrollViewRef = React.useRef();

    React.useEffect(() => {
        if (scrollable && scrollViewRef.current) {
            // Esperar un frame (o 100ms) para que el layout se calcule
            setTimeout(() => {
                scrollViewRef.current.scrollToEnd({ animated: true });
            }, 100);
        }
    }, [data, scrollable]); // Dependencias: cada vez que cambien, scrollear.

    const renderChart = (width) => (
        <LineChart
            data={chartData}
            width={width} 
            height={220}
            chartConfig={{
                ...chartConfig,
                count: segments,
                propsForLabels: {
                    fontSize: 10, // Asegurar tamaño legible
                }
            }}
            bezier 
            // Volvemos a -35 uniforme para ocultar el espacio reservado interno de la librería
            style={[styles.chartStyle, { marginLeft: -35, paddingRight: 35 }]} 
            withInnerLines={true}
            withOuterLines={false}
            withVerticalLabels={true}
            withHorizontalLabels={false} 
        />
    );

    return (
        <View style={[styles.chartContainer, { backgroundColor }]}>
            <Text style={[styles.chartTitle, { color: textColor }]}>{title}</Text>
            
            <View style={{ flexDirection: 'row', height: 220 }}>
                {/* EJE Y FIJO */}
                <View style={{ justifyContent: 'space-between', paddingRight: 0, paddingVertical: 10, height: 210 }}>
                    {yLabels.map((label, index) => (
                        <Text key={index} style={{ color: textColor, fontSize: 10, textAlign: 'right' }}>
                            {label}{unit ? unit : ''}
                        </Text>
                    ))}
                </View>

                {/* CONTENIDO GRÁFICO (Flexible) */}
                <View style={{ flex: 1, overflow: 'hidden', marginLeft: scrollable ? 10 : 0 }}>
                    {scrollable ? (
                        <ScrollView 
                            ref={scrollViewRef} // Asignar Ref
                            horizontal 
                            showsHorizontalScrollIndicator={false} 
                            contentContainerStyle={{ alignItems: 'center', paddingLeft: 0 }} 
                            onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: false })} // Auto-scroll al final
                        >
                            {renderChart(Math.max(screenWidth - 80, data.labels.length * 60))}
                        </ScrollView>
                    ) : (
                        <View style={{ flex: 1 }}>
                            {/* Reducimos un poco más el ancho para dar aire a la derecha */}
                            {renderChart(screenWidth - 60)} 
                        </View>
                    )}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    chartContainer: {
        backgroundColor: 'white',
        borderRadius: 8,
        padding: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        marginBottom: 20,
        alignItems: 'center'
    },
    chartTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
        paddingVertical: 8,
        color: '#333'
    },
    chartStyle: {
        marginVertical: 8,
        borderRadius: 8,
    }
});

export default LineChartComponent;