export interface ComponentConfig {
  button: {
    borderRadius: string;
    padding: {
      small: string;
      medium: string;
      large: string;
    };
    fontSize: {
      small: string;
      medium: string;
      large: string;
    };
    minHeight: {
      small: string;
      medium: string;
      large: string;
    };
  };
  card: {
    borderRadius: string;
    padding: string;
    boxShadow: string;
    border: string;
  };
  input: {
    borderRadius: string;
    padding: string;
    borderWidth: string;
    fontSize: string;
    minHeight: string;
  };
  spacing: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    '2xl': string;
  };
}

export const defaultComponentConfig: ComponentConfig = {
  button: {
    borderRadius: '0.375rem',
    padding: {
      small: '0.5rem 1rem',
      medium: '0.75rem 1.5rem',
      large: '1rem 2rem',
    },
    fontSize: {
      small: '0.875rem',
      medium: '1rem',
      large: '1.125rem',
    },
    minHeight: {
      small: '2rem',
      medium: '2.5rem',
      large: '3rem',
    },
  },
  card: {
    borderRadius: '0.5rem',
    padding: '1.5rem',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
    border: '1px solid',
  },
  input: {
    borderRadius: '0.375rem',
    padding: '0.75rem 1rem',
    borderWidth: '1px',
    fontSize: '1rem',
    minHeight: '2.5rem',
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
  },
};