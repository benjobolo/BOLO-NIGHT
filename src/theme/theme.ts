import { TextStyle, ViewStyle } from 'react-native';

interface Typography {
  h1: TextStyle;
  h2: TextStyle;
  h3: TextStyle;
  body: TextStyle;
  caption: TextStyle;
}

interface Theme {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: {
      main: string;
      card: string;
      modal: string;
    };
    text: {
      primary: string;
      secondary: string;
      accent: string;
    };
    gradient: {
      primary: string[];
      secondary: string[];
    };
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  typography: Typography;
  shadows: {
    small: ViewStyle;
    medium: ViewStyle;
    large: ViewStyle;
  };
}

export const theme: Theme = {
  colors: {
    primary: '#6C63FF', // Violet moderne
    secondary: '#FF6B6B', // Corail vif
    accent: '#00D9F5', // Bleu électrique
    background: {
      main: '#1A1B1E', // Noir profond
      card: '#2A2B2E', // Gris très foncé
      modal: '#2A2B2E', // Gris très foncé
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#A0A0A0',
      accent: '#00D9F5',
    },
    gradient: {
      primary: ['#6C63FF', '#4A42E8'], // Dégradé violet
      secondary: ['#FF6B6B', '#FF4757'], // Dégradé corail
    },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
  },
  typography: {
    h1: {
      fontSize: 32,
      fontWeight: '700',
      color: '#FFFFFF',
      letterSpacing: 0.5,
    },
    h2: {
      fontSize: 24,
      fontWeight: '700',
      color: '#FFFFFF',
      letterSpacing: 0.25,
    },
    h3: {
      fontSize: 20,
      fontWeight: '600',
      color: '#FFFFFF',
      letterSpacing: 0.15,
    },
    body: {
      fontSize: 16,
      color: '#A0A0A0',
      lineHeight: 24,
    },
    caption: {
      fontSize: 14,
      color: '#808080',
      lineHeight: 20,
    },
  },
  shadows: {
    small: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.30,
      shadowRadius: 4.65,
      elevation: 4,
    },
    large: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 6,
      },
      shadowOpacity: 0.37,
      shadowRadius: 7.49,
      elevation: 6,
    },
  },
}; 