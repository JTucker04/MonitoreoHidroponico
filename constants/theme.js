export const COLORS = {
    // Colores Principales (Naturaleza Tecnológica)
    primary: '#0F2027', // Dark Blue/Green Hue
    secondary: '#203A43',
    accent: '#2C5364',
    
    // Indicadores Estado
    success: '#4CAF50', // Green
    warning: '#FFC107', // Amber
    danger: '#FF5252',  // Red
    info: '#2196F3',    // Blue
    
    // UI Elements
    background: '#F0F4F8',
    cardBg: '#FFFFFF',
    textPrimary: '#1a4d2e',
    textSecondary: '#546E7A',
    textLight: '#FFFFFF',
    
    // Gradientes (Arrays para LinearGradient)
    gradPrimary: ['#0F2027', '#203A43', '#2C5364'],
    gradWater: ['#00c6ff', '#0072ff'],
    gradPh: ['#56ab2f', '#a8e063'],
    gradTemp: ['#FF416C', '#FF4B2B'],
    gradCe: ['#F7971E', '#FFD200'],
};

export const lightTheme = {
    ...COLORS,
    background: '#F0F4F8',
    cardBg: '#FFFFFF',
    textPrimary: '#1a4d2e',
    textSecondary: '#546E7A',
    borderColor: '#ddd',
    mode: 'light'
};

export const darkTheme = {
    ...COLORS,
    background: '#121212',
    cardBg: '#1E1E1E',
    textPrimary: '#E0E0E0', 
    textSecondary: '#B0B0B0',
    primary: '#4CAF50', // Brighter green for contrast in dark mode? Or keep brand? Let's keep brand identity but readable.
    // Overriding textPrimary to be light is key.
    borderColor: '#333',
    mode: 'dark'
};

export const SIZES = {
    base: 8,
    font: 14,
    radius: 12,
    padding: 24,
    
    // Font Sizes
    h1: 30,
    h2: 22,
    h3: 16,
    h4: 14,
    body1: 30,
    body2: 22,
    body3: 16,
    body4: 14,
};

export const SHADOWS = {
    light: {
        shadowColor: COLORS.primary,
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.22,
        shadowRadius: 2.22,
        elevation: 3,
    },
    medium: {
        shadowColor: COLORS.primary,
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.29,
        shadowRadius: 4.65,
        elevation: 7,
    },
    dark: {
        shadowColor: COLORS.primary,
        shadowOffset: {
            width: 0,
            height: 7,
        },
        shadowOpacity: 0.41,
        shadowRadius: 9.11,
        elevation: 14,
    },
};
