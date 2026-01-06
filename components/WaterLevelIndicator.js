import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { CircularProgress } from 'react-native-circular-progress';
import { Ionicons } from '@expo/vector-icons';
import GradientCard from './GradientCard';
import { COLORS, SIZES } from '../constants/theme';

const WaterLevelIndicator = ({ percentage, liters }) => {
    // Determinar color de barra basado en nivel
    const getTint = (p) => {
        if (p < 20) return COLORS.danger;
        if (p < 50) return COLORS.warning;
        return '#FFFFFF'; // Blanco sobre el fondo azul del gradiente se ve top
    };

    return (
        <GradientCard 
            colors={COLORS.gradWater} 
            style={styles.card}
        >
            <View style={styles.header}>
                <Ionicons name="water" size={20} color="white" />
                <Text style={styles.title}>Nivel de Agua</Text>
            </View>

            <View style={{ flex: 1, justifyContent: 'center' }}>
                <CircularProgress
                    size={120}
                    width={12}
                    fill={percentage}
                    tintColor={getTint(percentage)}
                    backgroundColor="rgba(255,255,255,0.2)"
                    rotation={0}
                    lineCap="round"
                >
                    {() => (
                        <View style={styles.innerContent}>
                            <Text style={styles.percentageText}>{percentage}%</Text>
                            <Text style={styles.litersText}>{liters} Litros</Text>
                        </View>
                    )}
                </CircularProgress>
            </View>
        </GradientCard>
    );
};

const styles = StyleSheet.create({
    card: {
        width: '100%', // Se adapta al contenedor padre
        minHeight: 200, // Altura igualada
        alignItems: 'center',
        padding: SIZES.base * 2,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        opacity: 0.9,
    },
    title: {
        color: 'white',
        fontWeight: 'bold',
        marginLeft: 5,
        fontSize: 14,
    },
    innerContent: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    percentageText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: 'white',
    },
    litersText: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
    },
});

export default WaterLevelIndicator;