import React from 'react';
import { View, Text, StyleSheet, Dimensions, ScrollView } from 'react-native';
import { LineChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

const LineChartComponent = ({ title, data, color, unit, textColor = '#333', backgroundColor = '#fff', scrollable = false, minMax = null }) => {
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
    // Además, EVITAMOS DUPLICADOS (ej. muchas veces la misma hora)
    const displayLabels = [];
    let lastLabel = '';
    
    // Check rápido: Si el primero y el último son iguales (todo en el mismo minuto),
    // solo mostramos el último para no ver "19:56 ...... 19:56"
    const firstLabel = data.labels[0];
    const finalLabel = data.labels[data.labels.length - 1];
    const hideFirst = (firstLabel === finalLabel) && data.labels.length > 1;

    data.labels.forEach((label, index) => {
         // Lógica para no repetir etiquetas adyacentes si son iguales (ej "10:00", "10:00")
         // Solo mostramos si cambio respecto a la ultima MOSTRADA o si es la primera/ultima
         let shows = (label !== lastLabel) || index === 0 || index === data.labels.length - 1;
         
         if (index === 0 && hideFirst) shows = false; // Ocultar el primero si es redundante con el último

         if (shows) {
             if (scrollable) {
                 displayLabels.push(label);
                 lastLabel = label;
             } else {
                 // Estático: Filtrar aún más para que quepan
                 // (total - 1 - index) % 2 === 0
                 if ((data.labels.length - 1 - index) % 2 === 0) {
                     displayLabels.push(label);
                     lastLabel = label;
                 } else {
                     displayLabels.push('');
                 }
             }
         } else {
             displayLabels.push('');
         }
    });

    // Configuración base
    const chartConfig = {
        backgroundGradientFrom: backgroundColor,
        backgroundGradientTo: backgroundColor,
        decimalPlaces: 1, 
        color: (opacity = 1) => textColor === '#333' ? `rgba(0, 0, 0, ${opacity})` : `rgba(255, 255, 255, ${opacity})`, 
        labelColor: (opacity = 1) => textColor,
        propsForDots: {
            r: '3',
            strokeWidth: '1',
            stroke: color
        },
        yAxisSuffix: unit ? ` ${unit}` : '',
    };

    // Validar valores para evitar NaNs
    const validValues = data.data.filter(v => typeof v === 'number' && isFinite(v));
    // Si no hay valores válidos, usar default 0 para evitar crash
    const values = validValues.length > 0 ? validValues : [0];

    // --- LÓGICA DE ESCALADO ---
    let minVal = Math.min(...values);
    let maxVal = Math.max(...values);
    
    if (minMax) {
        minVal = minMax[0];
        maxVal = minMax[1];
    } else {
        // Escala Inteligente (Smart Scaling)
        const getMinSpread = (u) => {
            if (!u) return 1;
            if (u.includes('pH')) return 2.0;
            if (u.includes('°')) return 3.0;
            if (u.includes('%')) return 10.0;
            if (u.includes('mS')) return 1.0;
            return 2.0; 
        };

        const minSpread = getMinSpread(unit);

        if ((maxVal - minVal) < minSpread) {
            const mid = (maxVal + minVal) / 2;
            minVal = mid - (minSpread / 2);
            maxVal = mid + (minSpread / 2);
        }
        
        const padding = (maxVal - minVal) * 0.05;
        minVal -= padding;
        maxVal += padding;

        if (unit && (unit.includes('%') || unit.includes('mS') || unit.includes('pH')) && minVal < 0) {
           minVal = 0; 
        }
    }

    // Dataset Invisible 1: Piso (Todo minVal)
    const floorData = new Array(displayLabels.length).fill(minVal);
    // Dataset Invisible 2: Techo (Todo maxVal)
    const ceilingData = new Array(displayLabels.length).fill(maxVal);

    const chartData = {
        labels: displayLabels,
        datasets: [
            {
                data: data.data,
                color: (opacity = 1) => color, 
                strokeWidth: 2 
            },
            // Datasets invisibles para "enmarcar" el dominio Y sin hacer líneas raras
            {
                data: floorData, 
                color: () => 'rgba(0,0,0,0)', 
                strokeWidth: 0,
                withDots: false
            },
            {
                data: ceilingData, 
                color: () => 'rgba(0,0,0,0)', 
                strokeWidth: 0,
                withDots: false
            }
        ]
    };

    const range = maxVal - minVal;
    
    // Generar 4 segmentos visuales
    const segments = 4;
    const yLabels = [];
    for (let i = segments; i >= 0; i--) {
        const val = minVal + (range * (i / segments));
        // Si tienes minMax, mostramos enteros (0, 25, 50, 75, 100) o fijo 1 decimal
        yLabels.push(Number.isInteger(val) ? val.toString() : val.toFixed(1));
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