import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { useEffect, ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { useAuth, landingPathFor } from "@/lib/auth";
import { AuthProvider } from "@/lib/AuthProvider";
import AppLayout from "@/components/layout/AppLayout";
import ClientLayout from "@/components/layout/ClientLayout";
import AdminLayout from "@/components/layout/AdminLayout";

import Login from "@/pages/Login";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import AppCenter from "@/pages/AppCenter";
import Dashboard from "@/pages/Dashboard";
import { EmployeePromise, ClientPromise } from "@/pages/promise/PromisePage";
import Profile from "@/pages/Profile";
import Projects from "@/pages/Projects";
import Tasks from "@/pages/Tasks";
import Timesheet from "@/pages/Timesheet";
import Payroll from "@/pages/Payroll";
import LearningHub from "@/pages/LearningHub";
import Leave from "@/pages/Leave";
import Approvals from "@/pages/Approvals";
import AIWorkspace from "@/pages/AIWorkspace";
import Payslips from "@/pages/Payslips";
import Reimbursements from "@/pages/Reimbursements";
import Courses from "@/pages/Courses";
import Certifications from "@/pages/Certifications";
import Performance from "@/pages/Performance";
import Reviews from "@/pages/Reviews";
import Announcements from "@/pages/Announcements";
import Helpdesk from "@/pages/Helpdesk";
import OrgChart from "@/pages/OrgChart";
import Wellness from "@/pages/Wellness";
import Policies from "@/pages/Policies";
import Benefits from "@/pages/Benefits";
import Documents from "@/pages/Documents";
import DocumentPreview from "@/pages/DocumentPreview";
import Jobs from "@/pages/Jobs";
import Settings from "@/pages/Settings";
import Notifications from "@/pages/Notifications";
import SearchResults from "@/pages/SearchResults";
import ProfileEdit from "@/pages/ProfileEdit";
import JobDetail from "@/pages/JobDetail";
import JobReferral from "@/pages/JobReferral";
import AnnouncementDetail from "@/pages/AnnouncementDetail";
import ApprovalDetail from "@/pages/ApprovalDetail";
import DocumentRequest from "@/pages/DocumentRequest";
import PolicyDetail from "@/pages/PolicyDetail";
import WellnessProgram from "@/pages/WellnessProgram";
import HealthCheck from "@/pages/HealthCheck";
import EAP from "@/pages/EAP";
import NewTicket from "@/pages/NewTicket";
import NewTask from "@/pages/NewTask";
import NewGoal from "@/pages/NewGoal";
import CourseDetail from "@/pages/CourseDetail";
import QuickCreate from "@/pages/QuickCreate";
import SignOut from "@/pages/SignOut";
import NewLeave from "@/pages/NewLeave";
import NewReimbursement from "@/pages/NewReimbursement";
import AddCertification from "@/pages/AddCertification";
import SavedJobs from "@/pages/SavedJobs";
import ChangePassword from "@/pages/ChangePassword";
import EAPChat from "@/pages/EAPChat";
import Innovation from "@/pages/Innovation";
import NationMentorship from "@/pages/NationMentorship";
import RudlynCares from "@/pages/RudlynCares";
import Feedback from "@/pages/Feedback";
import Investments from "@/pages/Investments";
import IdeasLab from "@/pages/IdeasLab";
import HRServices from "@/pages/HRServices";
import Compliance from "@/pages/Compliance";
import WorkforceAnalytics from "@/pages/WorkforceAnalytics";
import TravelVisa from "@/pages/TravelVisa";
import FacilityBooking from "@/pages/FacilityBooking";
import ExitManagement from "@/pages/ExitManagement";
import EmployeeRatings from "@/pages/EmployeeRatings";
import Recognition from "@/pages/Recognition";

// Client portal pages
import ClientDashboard from "@/pages/client/ClientDashboard";
import ClientTeam from "@/pages/client/ClientTeam";
import ClientApprovals from "@/pages/client/ClientApprovals";
import ClientSalaries from "@/pages/client/ClientSalaries";
import ClientBilling from "@/pages/client/ClientBilling";
import ClientContracts from "@/pages/client/ClientContracts";
import ClientServices from "@/pages/client/ClientServices";
import ClientTalentRequests from "@/pages/client/ClientTalentRequests";
import ClientDevelopment from "@/pages/client/ClientDevelopment";
import ClientCompliance from "@/pages/client/ClientCompliance";
import ClientReports from "@/pages/client/ClientReports";
import ClientGrowth from "@/pages/client/ClientGrowth";
import ClientPromotions from "@/pages/client/ClientPromotions";
import ClientRatings from "@/pages/client/ClientRatings";
import ClientNotifications from "@/pages/client/ClientNotifications";
import ClientProfile from "@/pages/client/ClientProfile";
import ClientSettings from "@/pages/client/ClientSettings";
import ClientSupport from "@/pages/client/ClientSupport";
import ClientReferral from "@/pages/client/ClientReferral";
import ClientCSREducation from "@/pages/client/ClientCSREducation";
import ClientCSRDonations from "@/pages/client/ClientCSRDonations";
import ClientLegal from "@/pages/client/ClientLegal";
import ClientPaymentMethod from "@/pages/client/ClientPaymentMethod";
import ClientPayments from "@/pages/client/ClientPayments";
import ClientSearchResults from "@/pages/client/ClientSearchResults";

// Admin portal pages
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminEmployees from "@/pages/admin/AdminEmployees";
import AdminClients from "@/pages/admin/AdminClients";
import AdminRecruitment from "@/pages/admin/AdminRecruitment";
import AdminPayroll from "@/pages/admin/AdminPayroll";
import AdminBilling from "@/pages/admin/AdminBilling";
import AdminCompliance from "@/pages/admin/AdminCompliance";
import AdminUsers from "@/pages/admin/AdminUsers";
import AdminSearchResults from "@/pages/admin/AdminSearchResults";
import {
  AdminOnboarding, AdminPerformance, AdminContracts, AdminTalentRequests,
  AdminSalaries, AdminInvoices, AdminPolicies, AdminReports, AdminNotifications, AdminSettings,
  AdminPaymentMethods, AdminPaymentRequests, AdminBankAccounts,
  AdminReimbursements, AdminHelpdesk, AdminRecords,
  AdminHRRequests, AdminDocumentRequests, AdminTravelRequests, AdminExitManagement,
} from "@/pages/admin/AdminPages";
import AdminLeaveManagement from "@/pages/admin/AdminLeaveManagement";
import AdminTimesheetManagement from "@/pages/admin/AdminTimesheetManagement";
import HRPromotionApprovals from "@/pages/admin/HRPromotionApprovals";
import MyPromotion from "@/pages/MyPromotion";
import SalaryAccount from "@/pages/SalaryAccount";
import MyOnboarding from "@/pages/MyOnboarding";

const queryClient = new QueryClient();

/**
 * Root redirect: signed-in users go to their portal; anyone else lands on /login.
 * Also enforces role boundaries — clients can't access employee routes and vice versa.
 */
function RootGate() {
  const { session } = useAuth();
  if (!session) return <Redirect to="/login" />;
  return <Redirect to={landingPathFor(session)} />;
}

function RequireEmployee({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [, navigate] = useLocation();
  useEffect(() => {
    if (!session) navigate("/login");
    else if (session.role !== "employee") navigate(landingPathFor(session));
  }, [session, navigate]);
  if (!session || session.role !== "employee") return null;
  return <>{children}</>;
}

function RequireClient({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [, navigate] = useLocation();
  useEffect(() => {
    if (!session) navigate("/login");
    else if (session.role !== "client") navigate(landingPathFor(session));
  }, [session, navigate]);
  if (!session || session.role !== "client") return null;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const [, navigate] = useLocation();
  useEffect(() => {
    if (!session) navigate("/login");
    else if (session.role !== "admin") navigate(landingPathFor(session));
  }, [session, navigate]);
  if (!session || session.role !== "admin") return null;
  return <>{children}</>;
}

function AdminRoutes() {
  return (
    <RequireAdmin>
      <AdminLayout>
        <Switch>
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/admin/employees" component={AdminEmployees} />
          <Route path="/admin/clients" component={AdminClients} />
          <Route path="/admin/recruitment" component={AdminRecruitment} />
          <Route path="/admin/onboarding" component={AdminOnboarding} />
          <Route path="/admin/performance" component={AdminPerformance} />
          <Route path="/admin/leave" component={AdminLeaveManagement} />
          <Route path="/admin/timesheet" component={AdminTimesheetManagement} />
          <Route path="/admin/contracts" component={AdminContracts} />
          <Route path="/admin/talent-requests" component={AdminTalentRequests} />
          <Route path="/admin/payroll" component={AdminPayroll} />
          <Route path="/admin/salaries" component={AdminSalaries} />
          <Route path="/admin/billing" component={AdminBilling} />
          <Route path="/admin/invoices" component={AdminInvoices} />
          <Route path="/admin/compliance" component={AdminCompliance} />
          <Route path="/admin/policies" component={AdminPolicies} />
          <Route path="/admin/reports" component={AdminReports} />
          <Route path="/admin/users" component={AdminUsers} />
          <Route path="/admin/notifications" component={AdminNotifications} />
          <Route path="/admin/settings" component={AdminSettings} />
          <Route path="/admin/payment-methods" component={AdminPaymentMethods} />
          <Route path="/admin/payment-requests" component={AdminPaymentRequests} />
          <Route path="/admin/hr-promotions" component={HRPromotionApprovals} />
          <Route path="/admin/bank-accounts"    component={AdminBankAccounts} />
          <Route path="/admin/reimbursements"  component={AdminReimbursements} />
          <Route path="/admin/helpdesk"           component={AdminHelpdesk} />
          <Route path="/admin/records"            component={AdminRecords} />
          <Route path="/admin/hr-requests"        component={AdminHRRequests} />
          <Route path="/admin/document-requests"  component={AdminDocumentRequests} />
          <Route path="/admin/travel-requests"    component={AdminTravelRequests} />
          <Route path="/admin/exit-management"    component={AdminExitManagement} />
          <Route path="/admin/search"             component={AdminSearchResults} />
          <Route component={NotFound} />
        </Switch>
      </AdminLayout>
    </RequireAdmin>
  );
}

function ClientRoutes() {
  return (
    <RequireClient>
      <ClientLayout>
        <Switch>
          <Route path="/client" component={ClientDashboard} />
          <Route path="/client/promise/:slug" component={ClientPromise} />
          <Route path="/client/team" component={ClientTeam} />
          <Route path="/client/approvals" component={ClientApprovals} />
          <Route path="/client/salaries" component={ClientSalaries} />
          <Route path="/client/billing" component={ClientBilling} />
          <Route path="/client/contracts" component={ClientContracts} />
          <Route path="/client/services" component={ClientServices} />
          <Route path="/client/talent-requests" component={ClientTalentRequests} />
          <Route path="/client/development" component={ClientDevelopment} />
          <Route path="/client/compliance" component={ClientCompliance} />
          <Route path="/client/reports" component={ClientReports} />
          <Route path="/client/growth" component={ClientGrowth} />
          <Route path="/client/promotions" component={ClientPromotions} />
          <Route path="/client/ratings" component={ClientRatings} />
          <Route path="/client/notifications" component={ClientNotifications} />
          <Route path="/client/profile" component={ClientProfile} />
          <Route path="/client/settings" component={ClientSettings} />
          <Route path="/client/support" component={ClientSupport} />
          <Route path="/client/referral" component={ClientReferral} />
          <Route path="/client/csr/education" component={ClientCSREducation} />
          <Route path="/client/csr/donations" component={ClientCSRDonations} />
          <Route path="/client/legal" component={ClientLegal} />
          <Route path="/client/payment-method" component={ClientPaymentMethod} />
          <Route path="/client/payments" component={ClientPayments} />
          <Route path="/client/search" component={ClientSearchResults} />
          <Route component={NotFound} />
        </Switch>
      </ClientLayout>
    </RequireClient>
  );
}

function EmployeeRoutes() {
  return (
    <RequireEmployee>
      <AppLayout>
        <Switch>
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/promise/:slug" component={EmployeePromise} />
          <Route path="/apps" component={AppCenter} />
          <Route path="/profile" component={Profile} />
          <Route path="/profile/edit" component={ProfileEdit} />
          <Route path="/projects" component={Projects} />
          <Route path="/tasks" component={Tasks} />
          <Route path="/tasks/new" component={NewTask} />
          <Route path="/timesheet" component={Timesheet} />
          <Route path="/payroll" component={Payroll} />
          <Route path="/payslips" component={Payslips} />
          <Route path="/reimbursements" component={Reimbursements} />
          <Route path="/learning" component={LearningHub} />
          <Route path="/courses" component={Courses} />
          <Route path="/courses/:id" component={CourseDetail} />
          <Route path="/certifications" component={Certifications} />
          <Route path="/performance" component={Performance} />
          <Route path="/performance/goals/new" component={NewGoal} />
          <Route path="/reviews" component={Reviews} />
          <Route path="/leave" component={Leave} />
          <Route path="/leave/new" component={NewLeave} />
          <Route path="/reimbursements/new" component={NewReimbursement} />
          <Route path="/certifications/add" component={AddCertification} />
          <Route path="/jobs/saved" component={SavedJobs} />
          <Route path="/settings/security/password" component={ChangePassword} />
          <Route path="/wellness/eap/chat" component={EAPChat} />
          <Route path="/innovation" component={Innovation} />
          <Route path="/nation" component={NationMentorship} />
          <Route path="/cares" component={RudlynCares} />
          <Route path="/feedback" component={Feedback} />
          <Route path="/investments" component={Investments} />
          <Route path="/ideas" component={IdeasLab} />
          <Route path="/onboarding" component={MyOnboarding} />
          <Route path="/hr-services" component={HRServices} />
          <Route path="/compliance" component={Compliance} />
          <Route path="/workforce-analytics" component={WorkforceAnalytics} />
          <Route path="/travel" component={TravelVisa} />
          <Route path="/facility" component={FacilityBooking} />
          <Route path="/exit" component={ExitManagement} />
          <Route path="/my-ratings" component={EmployeeRatings} />
          <Route path="/recognition" component={Recognition} />
          <Route path="/salary-account" component={SalaryAccount} />
          <Route path="/my-promotion" component={MyPromotion} />
          <Route path="/announcements" component={Announcements} />
          <Route path="/announcements/:id" component={AnnouncementDetail} />
          <Route path="/approvals" component={Approvals} />
          <Route path="/approvals/:id" component={ApprovalDetail} />
          <Route path="/helpdesk" component={Helpdesk} />
          <Route path="/helpdesk/new" component={NewTicket} />
          <Route path="/org-chart" component={OrgChart} />
          <Route path="/ai-workspace" component={AIWorkspace} />
          <Route path="/wellness" component={Wellness} />
          <Route path="/wellness/eap" component={EAP} />
          <Route path="/wellness/health-check" component={HealthCheck} />
          <Route path="/wellness/programs/:id" component={WellnessProgram} />
          <Route path="/policies" component={Policies} />
          <Route path="/policies/:id" component={PolicyDetail} />
          <Route path="/benefits" component={Benefits} />
          <Route path="/documents" component={Documents} />
          <Route path="/documents/preview" component={DocumentPreview} />
          <Route path="/documents/request" component={DocumentRequest} />
          <Route path="/jobs" component={Jobs} />
          <Route path="/jobs/refer" component={JobReferral} />
          <Route path="/jobs/:id" component={JobDetail} />
          <Route path="/settings" component={Settings} />
          <Route path="/notifications" component={Notifications} />
          <Route path="/search" component={SearchResults} />
          <Route path="/create" component={QuickCreate} />
          <Route component={NotFound} />
        </Switch>
      </AppLayout>
    </RequireEmployee>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={RootGate} />
      <Route path="/login" component={Login} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/reset-password" component={ResetPassword} />
      <Route path="/sign-out" component={SignOut} />
      <Route path="/client"><ClientRoutes /></Route>
      <Route path="/client/*"><ClientRoutes /></Route>
      <Route path="/admin"><AdminRoutes /></Route>
      <Route path="/admin/*"><AdminRoutes /></Route>
      <Route><EmployeeRoutes /></Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
