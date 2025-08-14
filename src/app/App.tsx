import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@/theme/ThemeContext';
import AppRouter from './router';

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
