import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const WaterLevelBar = ({ percentage, liters }) => {
    const { colors } = useTheme();
    
    // Asegurar rango 0-100
    const clampedPercentage = Math.min(Math.max(percentage, 0), 100);
    
    // Color dinámico según nivel
    let barColors = COLORS.gradWater;
    if (clampedPercentage < 20) barColors = [COLORS.danger, '#ff8a80'];
    else if (clampedPercentage < 40) barColors = [COLORS.warning, '#ffd54f'];

    return (
        <View style={[styles.container, { backgroundColor: colors.cardBg }]}>
            <View style={styles.header}>
                <View style={styles.iconTitle}>
                    <Ionicons name="water" size={20} color={COLORS.info} />
                    <Text style={[styles.label, { color: colors.textSecondary }]}>Nivel de Agua</Text>
                </View>
                <Text style={[styles.valueText, { color: colors.textPrimary }]}>{clampedPercentage}% <Text style={[styles.liters, { color: colors.textSecondary }]}>({liters} L)</Text></Text>
            </View>

            <View style={[styles.track, { backgroundColor: colors.mode === 'dark' ? '#333' : '#E0E0E0' }]}>
                <LinearGradient
                    colors={barColors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.fill, { width: `${clampedPercentage}%` }]}
                />
            </View>
            
            {clampedPercentage < 20 && (
                <Text style={styles.warning}>⚠️ Nivel crítico, rellenar tanque.</Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: 'white',
        borderRadius: SIZES.radius,
        padding: 20,
        ...SHADOWS.medium,
        marginBottom: 10,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    iconTitle: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8
    },
    label: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.textSecondary,
    },
    valueText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    liters: {
        fontSize: 14,
        fontWeight: 'normal',
        color: COLORS.textSecondary
    },
    track: {
        height: 18,
        backgroundColor: '#E0E0E0',
        borderRadius: 9,
        overflow: 'hidden',
    },
    fill: {
        height: '100%',
        borderRadius: 9,
    },
    warning: {
        marginTop: 8,
        color: COLORS.danger,
        fontWeight: 'bold',
        fontSize: 12
    }
});

export default WaterLevelBar;
