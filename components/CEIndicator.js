import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GradientCard from './GradientCard';
import { COLORS, SIZES } from '../constants/theme';

import { useSettings } from '../context/SettingsContext';

const CEIndicator = ({ ceValue }) => {
    const { settings } = useSettings();

    // Lógica para determinar el estado visual
    let statusText = "Normal";
    let statusColor = "white";
    
    if (settings) {
        if (ceValue > settings.ceMax) {
            statusText = "Alta";
            statusColor = "#ffebee"; // Rojizo claro
        } else if (ceValue < settings.ceMin) {
            statusText = "Baja";
            statusColor = "#e3f2fd"; // Azulado claro
        } else {
            statusText = "Óptima";
            statusColor = "#e8f5e9"; // Verdoso claro
        }
    }

    return (
        <GradientCard colors={COLORS.gradCe} style={styles.card}>
            <View style={styles.header}>
                <Ionicons name="flash" size={20} color="white" />
                <Text style={styles.title}>Conductividad</Text>
            </View>
            
            <View style={styles.content}>
                <Text style={styles.value}>{ceValue.toFixed(1)}</Text>
                <Text style={styles.unit}>mS/cm</Text>
                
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
        fontSize: 12,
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
    },
    unit: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.8)',
    },
    statusBadge: {
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 12,
        marginTop: 8
    }
});

export default CEIndicator;