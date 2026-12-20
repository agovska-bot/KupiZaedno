import { StoreProvider, useStore } from './context/StoreContext';
import { AuthScreen } from './components/AuthScreen';
import { Layout } from './components/Layout';
import { ToastContainer } from './components/ToastContainer';
import { DashboardView } from './views/DashboardView';
import { CatalogView } from './views/CatalogView';
import { OrdersView } from './views/OrdersView';
import { ProfileView } from './views/ProfileView';
import { AdminView } from './views/AdminView';

function AppContent() {
  const { state, currentUser } = useStore();

  if (!currentUser) {
    return (
      <>
        <AuthScreen />
        <ToastContainer />
      </>
    );
  }

  return (
    <>
      <Layout>
        {state.roleMode === 'admin' ? (
          <AdminView />
        ) : state.activeTab === 'dashboard' ? (
          <DashboardView />
        ) : state.activeTab === 'catalog' ? (
          <CatalogView />
        ) : state.activeTab === 'orders' ? (
          <OrdersView />
        ) : (
          <ProfileView />
        )}
      </Layout>
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
