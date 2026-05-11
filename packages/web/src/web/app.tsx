import { Route, Switch } from "wouter";
import { Provider } from "./components/provider";
import { AuthGuard } from "./components/auth-guard";
import { AdminGuard } from "./components/admin-guard";
import { AgentFeedback } from "@runablehq/website-runtime";
import Index from "./pages/index";
import BusinessLanding from "./pages/business";
import SearchPage from "./pages/search";
import GroomerProfilePage from "./pages/groomer-profile";
import BookingPage from "./pages/book";
import BlogPage from "./pages/blog";
import AboutPage from "./pages/about";
import ContactPage from "./pages/contact";
import CookiesPage from "./pages/cookies";
import PrivacyPage from "./pages/privacy";
import TermsOfUsePage from "./pages/terms-of-use";
import TermsOfServicePage from "./pages/terms-of-service";
import SignIn from "./pages/sign-in";
import SignUp from "./pages/sign-up";
import Onboarding from "./pages/onboarding";
import NotFound from "./pages/not-found";
import DashboardHome from "./pages/dashboard/index";
import CalendarPage from "./pages/dashboard/calendar";
import ServicesPage from "./pages/dashboard/services";
import ClientsPage from "./pages/dashboard/clients";
import ClientDetailPage from "./pages/dashboard/client-detail";
import FinancesPage from "./pages/dashboard/finances";
import SettingsPage from "./pages/dashboard/settings";
import AdminDashboard from "./pages/admin/index";
import AdminGroomers from "./pages/admin/groomers";
import AdminCreateGroomer from "./pages/admin/create-groomer";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <AuthGuard>
      <Component />
    </AuthGuard>
  );
}

function AdminRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <AdminGuard>
      <Component />
    </AdminGuard>
  );
}

function App() {
  return (
    <Provider>
      <Switch>
        {/* Public — B2C */}
        <Route path="/" component={Index} />
        <Route path="/business" component={BusinessLanding} />
        <Route path="/search" component={SearchPage} />
        <Route path="/groomer/:slug" component={GroomerProfilePage} />
        <Route path="/book/:slug" component={BookingPage} />

        {/* Info & Legal */}
        <Route path="/blog" component={BlogPage} />
        <Route path="/about" component={AboutPage} />
        <Route path="/contact" component={ContactPage} />
        <Route path="/cookies" component={CookiesPage} />
        <Route path="/privacy" component={PrivacyPage} />
        <Route path="/terms-of-use" component={TermsOfUsePage} />
        <Route path="/terms-of-service" component={TermsOfServicePage} />

        {/* Auth */}
        <Route path="/sign-in" component={SignIn} />
        <Route path="/sign-up" component={SignUp} />
        <Route path="/onboarding" component={Onboarding} />

        {/* Protected dashboard */}
        <Route path="/dashboard">
          {() => <ProtectedRoute component={DashboardHome} />}
        </Route>
        <Route path="/dashboard/calendar">
          {() => <ProtectedRoute component={CalendarPage} />}
        </Route>
        <Route path="/dashboard/services">
          {() => <ProtectedRoute component={ServicesPage} />}
        </Route>
        <Route path="/dashboard/clients">
          {() => <ProtectedRoute component={ClientsPage} />}
        </Route>
        <Route path="/dashboard/clients/:id">
          {() => <ProtectedRoute component={ClientDetailPage} />}
        </Route>
        <Route path="/dashboard/finances">
          {() => <ProtectedRoute component={FinancesPage} />}
        </Route>
        <Route path="/dashboard/settings">
          {() => <ProtectedRoute component={SettingsPage} />}
        </Route>

        {/* Admin */}
        <Route path="/admin">
          {() => <AdminRoute component={AdminDashboard} />}
        </Route>
        <Route path="/admin/groomers">
          {() => <AdminRoute component={AdminGroomers} />}
        </Route>
        <Route path="/admin/create-groomer">
          {() => <AdminRoute component={AdminCreateGroomer} />}
        </Route>

        {/* 404 */}
        <Route component={NotFound} />
      </Switch>
      {import.meta.env.DEV && <AgentFeedback />}
    </Provider>
  );
}

export default App;
