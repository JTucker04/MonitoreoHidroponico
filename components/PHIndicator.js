import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GradientCard from './GradientCard';
import { COLORS, SIZES } from '../constants/theme';

const PHIndicator = ({ phValue }) => {
    // Estado del pH
    const getStatus = (val) => {
        if (val < 5.5) return { text: 'Ácido', icon: 'alert-circle', color: COLORS.warning };
        if (val > 6.5) return { text: 'Alcalino', icon: 'alert-circle', color: COLORS.warning };
        return { text: 'Óptimo', icon: 'checkmark-circle', color: COLORS.success };
    };

    const status = getStatus(phValue);

    return (
        <GradientCard colors={COLORS.gradPh} style={styles.card}>
            <View style={styles.header}>
                <Ionicons name="flask" size={20} color="white" />
                <Text style={styles.title}>pH</Text>
            </View>

            <View style={styles.content}>
                <Text style={styles.value}>{phValue.toFixed(1)}</Text>
                
                <View style={styles.statusBadge}>
                    <Ionicons name={status.icon} size={14} color="white" style={{marginRight: 4}} />
                    <Text style={styles.statusText}>{status.text}</Text>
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
        marginBottom: 5,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 10,
    },
    statusText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '600',
    },
});

export default PHIndicator;