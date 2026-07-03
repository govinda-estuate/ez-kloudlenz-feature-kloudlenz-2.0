import React, { createContext, useContext, useState, useEffect } from 'react';
import { client } from '../actions/index';

const ClientContext = createContext();

export const useClient = () => {
    const context = useContext(ClientContext);
    if (!context) {
        throw new Error('useClient must be used within ClientProvider');
    }
    return context;
};

export const ClientProvider = ({ children }) => {
    // Initial state from localStorage or default empty
    const [availableClients, setAvailableClients] = useState(() => {
        const stored = localStorage.getItem('availableClients');
        return stored ? JSON.parse(stored) : [];
    });

    const [clientAccounts, setClientAccounts] = useState(() => {
        const stored = localStorage.getItem('clientAccounts');
        return stored ? JSON.parse(stored) : {};
    });

    const [activeClient, setActiveClient] = useState(() => {
        const stored = localStorage.getItem('activeClient');
        return stored || '';
    });

    const [loading, setLoading] = useState(true);

    const refreshClientDetails = async () => {
        const userEmail = localStorage.getItem('userEmail');
        if (!userEmail) {
            setLoading(false);
            return;
        }

        try {
            const response = await client.get(`/api/v1/account/getClientDetails/${userEmail}`);
            console.log('Client Details Response:', response.data);

            if (response.data && response.data.statusCode === 200) {
                const data = response.data.data;
                // Normalize client names to lowercase for keys if needed, but display properly
                let clients = [];
                let accounts = {};

                if (data.availableClients && Array.isArray(data.availableClients)) {
                    clients = data.availableClients.map(c => c.trim().toLowerCase());
                    accounts = data.accounts || {};
                } else if (Array.isArray(data)) {
                    clients = data.map(c => c.toString().trim().toLowerCase());
                } else {
                    // Fallback for unexpected structure
                    clients = Object.keys(data).map(k => k.trim().toLowerCase());
                    accounts = data;
                }

                // Sort clients to prioritize Zuora
                clients.sort((a, b) => {
                    if (a === 'zuora') return -1;
                    if (b === 'zuora') return 1;
                    return a.localeCompare(b);
                });

                // Save to state
                setAvailableClients(clients);
                setClientAccounts(accounts);
                localStorage.setItem('availableClients', JSON.stringify(clients));
                localStorage.setItem('clientAccounts', JSON.stringify(accounts));

                // Sync active client state with storage (critical for Login -> Dashboard transition)
                const currentActive = localStorage.getItem('activeClient');

                if (currentActive && clients.includes(currentActive)) {
                    // If storage has a valid client, ensure state matches it
                    if (activeClient !== currentActive) {
                        setActiveClient(currentActive);
                    }
                } else {
                    // If storage is empty or invalid (or mismatch), apply default priority
                    const defaultClient = clients.includes('zuora') ? 'zuora' : clients[0];
                    if (defaultClient) {
                        setActiveClient(defaultClient);
                        localStorage.setItem('activeClient', defaultClient);
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching client details:', error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch clients on mount
    useEffect(() => {
        refreshClientDetails();
    }, []);

    const switchClient = (clientId) => {
        if (!availableClients.includes(clientId)) return;

        if (clientId !== activeClient) {
            setActiveClient(clientId);
            localStorage.setItem('activeClient', clientId);
            window.location.reload();
        }
    };

    const value = {
        activeClient,
        availableClients,
        clientAccounts,
        hasMultipleClients: availableClients.length > 1,
        isZuora: activeClient?.toLowerCase() === 'zuora',
        isMaxio: activeClient?.toLowerCase() === 'maxio',
        switchClient,
        refreshClientDetails,
        loading,
        getAccountId: (clientId) => {
            const data = clientAccounts[clientId];
            if (!data) return null;
            return data.accountId || data.accountNumber || (typeof data === 'string' ? data : null);
        }
    };

    return (
        <ClientContext.Provider value={value}>
            {children}
        </ClientContext.Provider>
    );
};

export default ClientContext;
