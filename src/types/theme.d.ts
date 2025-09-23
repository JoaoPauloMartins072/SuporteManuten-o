// Declaração de tipos para o arquivo theme.js
declare module '../../assets/theme' {
  const theme: {
    colors: {
      primary: string;
      secondary: string;
      background: string;
      surface: string;
      text: string;
      error: string;
      warning: string;
      success: string;
      info: string;
    };
    spacing: {
      xs: number;
      sm: number;
      md: number;
      lg: number;
      xl: number;
    };
    typography: {
      h1: any;
      h2: any;
      h3: any;
      h4: any;
      h5: any;
      h6: any;
      body1: any;
      body2: any;
      caption: any;
      button: any;
    };
  };
  export default theme;
}
