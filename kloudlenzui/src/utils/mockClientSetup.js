/**
 * Mock Client Setup Helper
 * Run this in browser console to simulate different user scenarios
 */

// Scenario 1: User with both Zuora and Maxio accounts
function setupBothClients() {
    localStorage.setItem('availableClients', JSON.stringify(['zuora', 'maxio']));
    localStorage.setItem('clientAccounts', JSON.stringify({
        zuora: { accountId: 'A00005678', accountNumber: 'ACC-ZUORA-567' },
        maxio: { accountId: '123456', customerId: 'CUST-MAXIO-123' }
    }));
    localStorage.setItem('activeClient', 'zuora');
    console.log('✅ Setup complete: User has both Zuora and Maxio accounts');
    console.log('🔄 Reload the page to see the client selector');
}

// Scenario 2: User with only Zuora account
function setupZuoraOnly() {
    localStorage.setItem('availableClients', JSON.stringify(['zuora']));
    localStorage.setItem('clientAccounts', JSON.stringify({
        zuora: { accountId: 'A00001234', accountNumber: 'ACC-ZUORA-123' }
    }));
    localStorage.setItem('activeClient', 'zuora');
    console.log('✅ Setup complete: User has only Zuora account');
    console.log('🔄 Reload the page (client selector will be hidden)');
}

// Scenario 3: User with only Maxio account
function setupMaxioOnly() {
    localStorage.setItem('availableClients', JSON.stringify(['maxio']));
    localStorage.setItem('clientAccounts', JSON.stringify({
        maxio: { accountId: '567890', customerId: 'CUST-MAXIO-456' }
    }));
    localStorage.setItem('activeClient', 'maxio');
    console.log('✅ Setup complete: User has only Maxio account');
    console.log('🔄 Reload the page (client selector will be hidden)');
}

// Export to window for console access
window.setupBothClients = setupBothClients;
window.setupZuoraOnly = setupZuoraOnly;
window.setupMaxioOnly = setupMaxioOnly;

console.log('🎯 Mock Client Setup Helper Loaded!');
console.log('Available commands:');
console.log('  setupBothClients()  - User with Zuora AND Maxio (shows selector)');
console.log('  setupZuoraOnly()    - User with only Zuora (hides selector)');
console.log('  setupMaxioOnly()    - User with only Maxio (hides selector)');
