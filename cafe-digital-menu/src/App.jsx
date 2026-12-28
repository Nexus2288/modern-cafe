import { useState, useEffect } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import CustomerStorefront from './components/CustomerStorefront';
import AdminDashboard from './components/AdminDashboard';
import ToastContainer from './components/ToastContainer';

function AppRouter() {
  const { setScannedTable, setCustomerProfile, addToast } = useStore();
  const [view, setView] = useState(() =>
    window.location.hash === '#/admin' ? 'admin' : 'store'
  );

  useEffect(() => {
    const onHash = () => {
      setView(window.location.hash === '#/admin' ? 'admin' : 'store');
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const openAdmin = () => {
    window.location.hash = '#/admin';
    setView('admin');
    window.scrollTo({ top: 0 });
  };

  const openStore = () => {
    window.location.hash = '#/';
    setView('store');
    window.scrollTo({ top: 0 });
  };

  const handleSimulateTableScan = (tableName) => {
    setScannedTable(tableName);
    setCustomerProfile((prev) => ({ ...prev, table: tableName }));
    addToast(`QR Scanned: ${tableName} auto-selected!`, 'success');
    openStore();
  };

  return (
    <>
      {view === 'admin' ? (
        <AdminDashboard
          onBackToStore={openStore}
          onSimulateTable={handleSimulateTableScan}
        />
      ) : (
        <CustomerStorefront onOpenAdmin={openAdmin} />
      )}
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}
