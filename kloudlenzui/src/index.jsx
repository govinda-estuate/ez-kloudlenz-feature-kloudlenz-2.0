import React from 'react';

import './index.css';
import './styles/GlobalTheme.css';
import App from './App';
import * as serviceWorker from './serviceWorker';
import { Provider } from 'react-redux';
import { createStore, applyMiddleware } from 'redux';
import ReduxThunk from 'redux-thunk';
import ReduxLogger from 'redux-logger';
import Reducers from './reducers';



const enhancersDev = [ReduxThunk, ReduxLogger];
const enhancersProd = [ReduxThunk];
const store = () => {
    if (process.env.NODE_ENV === 'production') {
        return createStore(Reducers, applyMiddleware(...enhancersProd))
    }
    return createStore(Reducers, applyMiddleware(...enhancersDev))
};

import { createRoot } from 'react-dom/client';
import { ThemeProvider, createTheme, StyledEngineProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { ClientProvider } from './context/ClientContext';

// Load mock client setup helper in development
if (import.meta.env.DEV) {
    import('./utils/mockClientSetup');
}

const theme = createTheme({
    components: {
        MuiTextField: {
            defaultProps: {
                autoComplete: 'off',
            },
        },
        MuiInputBase: {
            defaultProps: {
                autoComplete: 'off',
            },
        },
    },
});

const container = document.getElementById('root');
const root = createRoot(container);
root.render(
    <Provider store={store()}>
        <ClientProvider>
            <StyledEngineProvider injectFirst>
                <ThemeProvider theme={theme}>
                    <CssBaseline />
                    <App />
                </ThemeProvider>
            </StyledEngineProvider>
        </ClientProvider>
    </Provider>
);

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://bit.ly/CRA-PWA
serviceWorker.unregister();
