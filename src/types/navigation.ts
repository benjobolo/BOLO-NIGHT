import { Theme } from '@react-navigation/native';

declare module '@react-navigation/native' {
  export interface Theme {
    dark: boolean;
    colors: {
      primary: string;
      background: string;
      card: string;
      text: {
        primary: string;
        secondary: string;
      };
      border: string;
      notification: string;
    };
  }
} 