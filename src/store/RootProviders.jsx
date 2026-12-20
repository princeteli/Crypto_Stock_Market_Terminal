// ============================================================
// Root Store Provider — wraps all feature Contexts
// Import this once in main.jsx / AppRoutes
// ============================================================
import { AuthProvider }      from '../features/auth/state/authContext';
import { MarketProvider }    from '../features/market/state/marketContext';
import { OrderProvider }     from '../features/order/state/orderContext';
import { PortfolioProvider } from '../features/portfolio/state/portfolioContext';
import { TerminalProvider }  from '../features/terminal/state/terminalContext';
import { BookProvider }      from '../features/book/state/bookContext';

/**
 * Nest all feature providers. Order matters:
 *   Auth → Market → Order → Portfolio → Terminal → Book
 * (deeper providers can safely consume shallower ones via their hooks)
 */
export default function RootProviders({ children }) {
  return (
    <AuthProvider>
      <MarketProvider>
        <OrderProvider>
          <PortfolioProvider>
            <TerminalProvider>
              <BookProvider>
                {children}
              </BookProvider>
            </TerminalProvider>
          </PortfolioProvider>
        </OrderProvider>
      </MarketProvider>
    </AuthProvider>
  );
}
