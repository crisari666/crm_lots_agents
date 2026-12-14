import { createBrowserRouter } from "react-router-dom";
import UsersList from "../features/users-list/users-list-view";
import SignInView from "../features/signin/signin";
import LogoutView from "../features/logout/logout";
import OfficesListView from "../features/offices/offices-list/offices-list-view";
import HandleOfficeView from "../features/offices/handle-office/handle-office-view";
import DashboardView from "../features/dashboard/dashboard-view";
import { HandleUserView } from "../features/handle-user/handle-user-view";
import ImportUsersPage from "../features/import-users/import-users-page";
import EventGatewayView from "../views/event-gateway.view";
import OfficeDashboardView from "../views/office-dashboard-view";
import FaceAuthView from "../views/face-auth-view";
import FaceAuthFaceDetection from "../views/face-auth-face-detection";
import DashboardContent from "../views/dashboard-view";
import QrArriveView from "../views/qr-arrive-view";
import SettingsView from "../views/settings-view";
import BrandingSettingsPage from "../features/branding/pages/branding-settings-page";
import TwilioNumbersView from "../views/twilio-numbers-view";
import OfficeLevelView from "../views/office-level-view";
import StepByWeekReportsView from "../views/steps-by-weeks-report-view";
import ArrivalHistoryView from "../views/arrival-history-view";
import AuditsPage from "../views/audits-page";
import ProjectListPage from "../features/project/pages/project-list-page";
import CreateProjectPage from "../features/project/pages/create-project-page";
import EditProjectPage from "../features/project/pages/edit-project-page";
import LotInventoryHubPage from "../features/project/lot-inventory/pages/lot-inventory-hub-page";
import LotInventoryWorkspacePage from "../features/project/lot-inventory/pages/lot-inventory-workspace-page";
import Project3dStudioPage from "../features/project/project-3d-studio/pages/project-3d-studio-page";
import UsersOnboardingStatusView from "../features/users-onboarding-status/users-onboarding-status-view";
import TrainingTrakingPage from "../features/training-traking/pages/training-traking-page";
import TrainingSessionsPage from "../features/training-sessions/pages/training-sessions-page";
import CustomersPage from "../features/customer-v2/pages/customers-page";
import CustomersCallLogsPage from "../features/customer-v2/pages/customers-call-logs-page";
import CallAuditQueuePage from "../features/customer-v2/pages/call-audit-queue-page";
import CallAuditAiReviewPage from "../features/customer-v2/pages/call-audit-ai-review-page";
import OnboardingVoiceCallAuditAiReviewPage from "../features/onboarding-voice-call-audit/pages/onboarding-voice-call-audit-ai-review-page";
import CustomersEventsPage from "../features/customer-v2/pages/customers-events-page";
import CustomerAssignmentAuditPage from "../features/customer-assignment-audit/pages/customer-assignment-audit-page";
import LeadConversationsPage from "../features/lead-conversations/pages/lead-conversations-page";
import LeadVoiceCallsPage from "../features/lead-voice-calls/pages/lead-voice-calls-page";
import LeadCallSchedulePage from "../features/lead-call-schedule/pages/lead-call-schedule-page";
import LeadAssistantPage from "../features/lead-assistant/pages/lead-assistant-page";
import MetaLeadFormsPage from "../features/meta-lead-forms/pages/meta-lead-forms-page";
import LeadsPage from "../features/leads/pages/leads-page";
import ImportCustomersPage from "../features/import-customers/import-customers-page";
import StepsV2Page from "../features/steps-v2/pages/steps-v2-page";
import ProjectReleasesPage from "../features/project-release/pages/project-releases-page";
import SignedContractView from "../features/signed-contract/signed-contract-view";
import SignupCampaignView from "../features/signup-campaign/signup-campaign-view";
import JobCampaignView from "../features/job-campaigns/job-campaign-view";
import CeoLeadsResumePage from "../features/ceo-operations-summary/pages/ceo-leads-resume-page";
import StaffPerformanceReportPage from "../features/staff-performance-report/pages/staff-performance-report-page";
import ReferralFollowUpPage from "../features/referral-follow-up/pages/referral-follow-up-page";
import LeadCandidatesPage from "../features/lead-candidates/pages/lead-candidates-page";
import CustomerPaymentsAuditoryPage from "../features/customer-payment/pages/customer-payments-auditory-page";
import SalesDownPaymentsReportPage from "../features/sales-down-payments-report/pages/sales-down-payments-report-page";
import UserProfilePage from "../features/user-profile/pages/user-profile-page";
import WhatsappMarketingView from "../features/whatsapp-marketing/whatsapp-marketing-view";
import WhatsappMarketingListPage from "../features/whatsapp-marketing/pages/whatsapp-marketing-list-page";
import WhatsappMarketingNewPage from "../features/whatsapp-marketing/pages/whatsapp-marketing-new-page";
import WhatsappMarketingDetailPage from "../features/whatsapp-marketing/pages/whatsapp-marketing-detail-page";
import WebinarPage from "../features/webinar/pages/webinar-page";
import LiveCallsPage from "../features/live-calls/live-calls-page";
const router = createBrowserRouter([
  { path: "/", element: <SignInView /> },
  { path: "", element: <SignInView /> },
  { path: "/login", element: <SignInView /> },
  { path: "/logout", element: <LogoutView /> },
  {
    path: "/dashboard",
    element: <DashboardView />,
    children: [
      { path: "", element: <DashboardContent /> },
      { path: "customers-v2", element: <CustomersPage /> },
      { path: "customers-v2/call-logs", element: <CustomersCallLogsPage /> },
      { path: "customers-v2/live-calls", element: <LiveCallsPage /> },
      { path: "customers-v2/call-audit", element: <CallAuditQueuePage /> },
      { path: "customers-v2/call-audit-ai", element: <CallAuditAiReviewPage /> },
      {
        path: "onboarding-voice-call-audit-ai",
        element: <OnboardingVoiceCallAuditAiReviewPage />,
      },
      { path: "customers-v2/events", element: <CustomersEventsPage /> },
      { path: "customers-v2/assignment-audit", element: <CustomerAssignmentAuditPage /> },
      { path: "leads", element: <LeadsPage /> },
      { path: "lead-conversations", element: <LeadConversationsPage /> },
      { path: "lead-voice-calls", element: <LeadVoiceCallsPage /> },
      { path: "lead-call-schedule", element: <LeadCallSchedulePage /> },
      { path: "meta-lead-forms", element: <MetaLeadFormsPage /> },
      { path: "lead-assistant", element: <LeadAssistantPage /> },
      { path: "customers-v2/import", element: <ImportCustomersPage /> },
      { path: "webinar", element: <WebinarPage /> },
      { path: "steps-v2", element: <StepsV2Page /> },
      { path: "staff-performance", element: <StaffPerformanceReportPage /> },
      { path: "sales-down-payments-report", element: <SalesDownPaymentsReportPage /> },
      { path: "office-dashboard/:officeId", element: <OfficeDashboardView /> },
      { path: "twilio-numbers", element: <TwilioNumbersView /> },
      { path: "projects", element: <ProjectListPage /> },
      { path: "lot-inventory", element: <LotInventoryHubPage /> },
      { path: "lot-inventory/:projectId", element: <LotInventoryWorkspacePage /> },
      { path: "lot-inventory/:projectId/studio", element: <Project3dStudioPage /> },
      { path: "project-releases", element: <ProjectReleasesPage /> },
      { path: "create-project", element: <CreateProjectPage /> },
      { path: "edit-project/:projectId", element: <EditProjectPage /> },
      { path: "traninng-traking", element: <TrainingTrakingPage /> },
      { path: "training-sessions", element: <TrainingSessionsPage /> },
      { path: "offices-list", element: <OfficesListView /> },
      { path: "handle-office", element: <HandleOfficeView /> },
      { path: "handle-office/:officeId", element: <HandleOfficeView /> },
      { path: "office-levels", element: <OfficeLevelView /> },
      { path: "user-log-arrive", element: <ArrivalHistoryView /> },
      { path: "events-gateway", element: <EventGatewayView /> },
      { path: "face-auth", element: <FaceAuthView /> },
      { path: "face-auth-cam-face", element: <FaceAuthFaceDetection /> },
      { path: "log-arrive", element: <QrArriveView /> },
      { path: "settings", element: <SettingsView /> },
      { path: "branding", element: <BrandingSettingsPage /> },
      { path: "steps-week-stats", element: <StepByWeekReportsView /> },
      { path: "audits", element: <AuditsPage /> },
      { path: "ceo-leads-resume", element: <CeoLeadsResumePage /> },
      { path: "handle-user", element: <HandleUserView /> },
      { path: "handle-user/:userId", element: <HandleUserView /> },
      { path: "users", element: <UsersList /> },
      { path: "users/profile", element: <UserProfilePage /> },
      { path: "users/referral-follow-up", element: <ReferralFollowUpPage /> },
      { path: "referidos/lead-candidates", element: <LeadCandidatesPage /> },
      { path: "import-users", element: <ImportUsersPage /> },
      { path: "users-onboarding-status", element: <UsersOnboardingStatusView /> },
      { path: "signed-contracts", element: <SignedContractView /> },
      { path: "signup-campaigns", element: <SignupCampaignView /> },
      { path: "job-campaigns", element: <JobCampaignView /> },
      { path: "customer-payments-auditory", element: <CustomerPaymentsAuditoryPage /> },
      {
        path: "whatsapp-marketing",
        element: <WhatsappMarketingView />,
        children: [
          { index: true, element: <WhatsappMarketingListPage /> },
          { path: "new", element: <WhatsappMarketingNewPage /> },
          { path: ":campaignId", element: <WhatsappMarketingDetailPage /> },
        ],
      },
    ],
  },
]);

export default router;
