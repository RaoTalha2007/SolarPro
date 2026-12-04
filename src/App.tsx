import React from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { SolarProProvider, useSolarPro } from './context/SolarProContext';
import { AppShell } from './components/layout/AppShell';
import { ToastContainer } from './components/ui/ToastContainer';
import { LoginScreen } from './screens/LoginScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { LoadCalculatorScreen } from './screens/LoadCalculatorScreen';
import { ClientsScreen } from './screens/ClientsScreen';
import { ClientDetailScreen } from './screens/ClientDetailScreen';
import { SystemEstimatorScreen } from './screens/SystemEstimatorScreen';
import { RatesMaterialsScreen } from './screens/RatesMaterialsScreen';
import { QuotationsListScreen } from './screens/QuotationsListScreen';
import { CreateQuotationScreen } from './screens/CreateQuotationScreen';
import { QuotationDetailScreen } from './screens/QuotationDetailScreen';
import { pageVariants } from './motion/variants';

const ScreenRouter: React.FC = () => {
  const { currentScreen, user } = useSolarPro();

  if (!user || currentScreen === 'login') {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="login-screen"
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          <LoginScreen />
        </motion.div>
      </AnimatePresence>
    );
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'dashboard':
        return <DashboardScreen />;
      case 'clients':
        return <ClientsScreen />;
      case 'client-detail':
        return <ClientDetailScreen />;
      case 'load-calculator':
        return <LoadCalculatorScreen />;
      case 'estimator':
        return <SystemEstimatorScreen />;
      case 'rates':
        return <RatesMaterialsScreen />;
      case 'quotations':
        return <QuotationsListScreen />;
      case 'quotation-create':
        return <CreateQuotationScreen />;
      case 'quotation-detail':
        return <QuotationDetailScreen />;
      default:
        return <DashboardScreen />;
    }
  };

  return (
    <AppShell>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
};

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SolarProProvider>
        <ScreenRouter />
        <ToastContainer />
      </SolarProProvider>
    </MotionConfig>
  );
}

export default App;
