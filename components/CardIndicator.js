import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const CardIndicator = ({ title, iconName, iconColor, value, unit, children }) => {
    return (
        <View style={styles.card}>
            <View style={styles.titleContainer}>
                <Text style={styles.cardTitle}>{title}</Text>
                <MaterialCommunityIcons name={iconName} size={20} color={iconColor} />
            </View>

            <View style={styles.visualContainer}>
                {children} 
            </View>

            <Text style={styles.valueText}>
                {value} 
                {unit && <Text style={styles.unitText}> {unit}</Text>}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: 'white',
        borderRadius: 8,
        padding: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        marginBottom: 15,
        flex: 1, 
        minWidth: '45%', 
        marginHorizontal: 5,
    },
    titleContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        paddingBottom: 8,
        marginBottom: 10,
    },
    cardTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
        textAlign: 'center',
        marginRight: 5,
    },
    visualContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 10,
    },
    valueText: {
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop: 5,
        color: '#1a4d2e',
    },
    unitText: {
        fontSize: 14,
        fontWeight: 'normal',
        color: '#666',
    }
});

export default CardIndicator;