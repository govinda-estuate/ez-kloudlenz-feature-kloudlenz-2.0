import React from 'react';
import './App.css';
import PageContent from './components/Route';
import { ClientProvider } from './context/ClientContext';
import ErrorBoundary from './components/reusablecomponents/ErrorBoundary';




import { NotificationProvider } from './context/NotificationContext';

function App() {

  return (
    <div className="App">
      {/* <SimpleTable/> */}
      {/* <Pricing/>  */}
      <NotificationProvider>
        <ErrorBoundary>
          <PageContent />
        </ErrorBoundary>
      </NotificationProvider>
      {/* <ReviewKart/>    */}
      {/* <Confirmation/> */}
      {/* <Receipt/> */}
      {/* <SignUp />  */}
      {/* <Login/>      */}

    </div>
  );
}

export default App;
