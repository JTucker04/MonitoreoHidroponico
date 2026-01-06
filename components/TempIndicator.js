import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GradientCard from './GradientCard';
import { COLORS, SIZES } from '../constants/theme';

import { useSettings } from '../context/SettingsContext';

const TempIndicator = ({ tempValue }) => {
    const { settings } = useSettings();

    // Lógica para determinar el estado visual
    let statusText = "Normal";
    let statusColor = "white"; // Por defecto blanco sobre el degradado naranjo
    let opacity = 0.8;

    if (settings) {
        if (tempValue > settings.tempMax) {
            statusText = "Alta";
            statusColor = "#ffebee"; // Tono rojizo muy claro
            opacity = 1;
        } else if (tempValue < settings.tempMin) {
            statusText = "Baja";
            statusColor = "#e3f2fd"; // Tono azulado muy claro
        } else {
            statusText = "Óptima";
        }
    }

    return (
        <GradientCard colors={COLORS.gradTemp} style={styles.card}>
            <View style={styles.header}>
                <Ionicons name="thermometer" size={20} color="white" />
                <Text style={styles.title}>Temp</Text>
            </View>

            <View style={styles.content}>
                <Text style={styles.value}>{tempValue}º</Text>
                <View style={[styles.statusBadge, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                    <Text style={{ color: statusColor, fontWeight: 'bold', fontSize: 12 }}>
                        {statusText}
                    </Text>
                </View>
            </View>
        </GradientCard>
    );
};

const styles = StyleSheet.create({
    card: {
        width: '100%',
        minHeight: 200, 
        padding: SIZES.base * 2,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        opacity: 0.9,
    },
    title: {
        color: 'white',
        fontWeight: 'bold',
        marginLeft: 5,
        fontSize: 14,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    value: {
        fontSize: 32,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 5
    },
    statusBadge: {
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 12,
        marginTop: 5
    }
});

export default TempIndicator;