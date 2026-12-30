import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider, useApp } from '@/context/AppContext'
import { ROLE_HOME_PATH } from '@/auth/permissions'
import { PermissionGuard, ProtectedRoute, RoleGuard } from '@/auth/Guards'
import { BusinessLayout } from '@/layouts/BusinessLayout'
import { SuperAdminLayout } from '@/layouts/SuperAdminLayout'

import { PublicLayout } from '@/layouts/PublicLayout'
import { LandingPage } from '@/pages/LandingPage'
import { FeaturesPage } from '@/pages/FeaturesPage'
import { PricingPage } from '@/pages/PricingPage'
import { AboutPage } from '@/pages/AboutPage'
import { SecurityPage } from '@/pages/SecurityPage'
import { ContactPage } from '@/pages/ContactPage'
import { AuthPage } from '@/pages/AuthPage'
import { OnboardingPage } from '@/pages/OnboardingPage'
import { InvoicesPage } from '@/pages/InvoicesPage'
import { InvoiceDetailPage } from '@/pages/InvoiceDetailPage'
import { CreateInvoicePage } from '@/pages/CreateInvoicePage'
import { PaymentsPage } from '@/pages/PaymentsPage'
import { CustomersPage } from '@/pages/CustomersPage'
import { SuppliersPage } from '@/pages/SuppliersPage'
import { ExpensesPage } from '@/pages/ExpensesPage'
import { CashFlowPage } from '@/pages/CashFlowPage'
import { AnalyticsPage } from '@/pages/AnalyticsPage'
import { AIAssistantPage } from '@/pages/AIAssistantPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { NotificationsPage } from '@/pages/NotificationsPage'
import { DocumentReviewPage } from '@/pages/DocumentReviewPage'
import { ErrorStatesPage } from '@/pages/ErrorStatesPage'
import { TeamManagementPage } from '@/pages/TeamManagementPage'
import { AuditLogsPage } from '@/pages/AuditLogsPage'
import { HelpSupportPage } from '@/pages/HelpSupportPage'

import { OwnerDashboardPage } from '@/roles/owner/OwnerDashboardPage'
import { AdminDashboardPage } from '@/roles/admin/AdminDashboardPage'
import { AccountantDashboardPage } from '@/roles/accountant/AccountantDashboardPage'
import { TaxGstReportsPage } from '@/roles/accountant/TaxGstReportsPage'
import { ReceivablesPayablesPage } from '@/roles/accountant/ReceivablesPayablesPage'
import { EmployeeDashboardPage } from '@/roles/employee/EmployeeDashboardPage'
import { TasksPage } from '@/roles/employee/TasksPage'
import { SuperAdminDashboardPage } from '@/roles/super-admin/SuperAdminDashboardPage'
import { PlatformBusinessesPage } from '@/roles/super-admin/PlatformBusinessesPage'
import { PlatformModulePage } from '@/roles/super-admin/PlatformModulePage'

function RoleHomeRedirect() {
  const { role } = useApp()
  return <Navigate to={ROLE_HOME_PATH[role]} replace />
}

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Landing Pages */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/security" element={<SecurityPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>

          {/* Public Auth Routes */}
          <Route path="/login" element={<AuthPage initialMode="login" />} />
          <Route path="/register" element={<AuthPage initialMode="register" />} />
          <Route path="/verify-otp" element={<AuthPage initialMode="otp" />} />
          <Route path="/forgot-password" element={<AuthPage initialMode="forgot" />} />
          <Route path="/reset-password" element={<AuthPage initialMode="reset" />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/app" element={<RoleHomeRedirect />} />

            {/* Business Application Layout (Owner, Admin, Accountant, Employee) */}
            <Route element={<BusinessLayout />}>
              <Route path="/onboarding" element={<OnboardingPage />} />
              <Route path="/help" element={<HelpSupportPage />} />
              <Route path="/403" element={<ErrorStatesPage defaultMode="403" />} />
              <Route path="/404" element={<ErrorStatesPage defaultMode="404" />} />

              {/* 1. OWNER ROUTES */}
              <Route
                path="/app/owner"
                element={
                  <RoleGuard allowedRoles={['OWNER']}>
                    <OwnerDashboardPage />
                  </RoleGuard>
                }
              />
              <Route path="/app/owner/dashboard" element={<RoleGuard allowedRoles={['OWNER']}><OwnerDashboardPage /></RoleGuard>} />
              <Route path="/app/owner/invoices" element={<RoleGuard allowedRoles={['OWNER']}><InvoicesPage /></RoleGuard>} />
              <Route path="/app/owner/invoices/new" element={<RoleGuard allowedRoles={['OWNER']}><CreateInvoicePage /></RoleGuard>} />
              <Route path="/app/owner/invoices/:id" element={<RoleGuard allowedRoles={['OWNER']}><InvoiceDetailPage /></RoleGuard>} />
              <Route path="/app/owner/payments" element={<RoleGuard allowedRoles={['OWNER']}><PaymentsPage /></RoleGuard>} />
              <Route path="/app/owner/customers" element={<RoleGuard allowedRoles={['OWNER']}><CustomersPage /></RoleGuard>} />
              <Route path="/app/owner/suppliers" element={<RoleGuard allowedRoles={['OWNER']}><SuppliersPage /></RoleGuard>} />
              <Route path="/app/owner/expenses" element={<RoleGuard allowedRoles={['OWNER']}><ExpensesPage /></RoleGuard>} />
              <Route path="/app/owner/cash-flow" element={<RoleGuard allowedRoles={['OWNER']}><CashFlowPage /></RoleGuard>} />
              <Route path="/app/owner/analytics" element={<RoleGuard allowedRoles={['OWNER']}><AnalyticsPage /></RoleGuard>} />
              <Route path="/app/owner/assistant" element={<RoleGuard allowedRoles={['OWNER']}><AIAssistantPage /></RoleGuard>} />
              <Route path="/app/owner/documents" element={<RoleGuard allowedRoles={['OWNER']}><DocumentReviewPage /></RoleGuard>} />
              <Route path="/app/owner/team" element={<RoleGuard allowedRoles={['OWNER']}><TeamManagementPage /></RoleGuard>} />
              <Route path="/app/owner/roles" element={<RoleGuard allowedRoles={['OWNER']}><TeamManagementPage showRolesMatrix /></RoleGuard>} />
              <Route path="/app/owner/notifications" element={<RoleGuard allowedRoles={['OWNER']}><NotificationsPage /></RoleGuard>} />
              <Route path="/app/owner/subscription" element={<RoleGuard allowedRoles={['OWNER']}><SettingsPage /></RoleGuard>} />
              <Route path="/app/owner/settings" element={<RoleGuard allowedRoles={['OWNER']}><SettingsPage /></RoleGuard>} />
              <Route path="/app/owner/security" element={<RoleGuard allowedRoles={['OWNER']}><SettingsPage /></RoleGuard>} />
              <Route path="/app/owner/audit-logs" element={<RoleGuard allowedRoles={['OWNER']}><AuditLogsPage title="Audit Logs" /></RoleGuard>} />

              {/* 2. ADMIN ROUTES */}
              <Route path="/app/admin/dashboard" element={<RoleGuard allowedRoles={['ADMIN']}><AdminDashboardPage /></RoleGuard>} />
              <Route path="/app/admin/invoices" element={<RoleGuard allowedRoles={['ADMIN']}><InvoicesPage /></RoleGuard>} />
              <Route path="/app/admin/invoices/new" element={<RoleGuard allowedRoles={['ADMIN']}><CreateInvoicePage /></RoleGuard>} />
              <Route path="/app/admin/invoices/:id" element={<RoleGuard allowedRoles={['ADMIN']}><InvoiceDetailPage /></RoleGuard>} />
              <Route path="/app/admin/payments" element={<RoleGuard allowedRoles={['ADMIN']}><PaymentsPage /></RoleGuard>} />
              <Route path="/app/admin/customers" element={<RoleGuard allowedRoles={['ADMIN']}><CustomersPage /></RoleGuard>} />
              <Route path="/app/admin/suppliers" element={<RoleGuard allowedRoles={['ADMIN']}><SuppliersPage /></RoleGuard>} />
              <Route path="/app/admin/expenses" element={<RoleGuard allowedRoles={['ADMIN']}><ExpensesPage /></RoleGuard>} />
              <Route path="/app/admin/cash-flow" element={<RoleGuard allowedRoles={['ADMIN']}><CashFlowPage /></RoleGuard>} />
              <Route path="/app/admin/analytics" element={<RoleGuard allowedRoles={['ADMIN']}><AnalyticsPage /></RoleGuard>} />
              <Route path="/app/admin/assistant" element={<RoleGuard allowedRoles={['ADMIN']}><AIAssistantPage /></RoleGuard>} />
              <Route path="/app/admin/documents" element={<RoleGuard allowedRoles={['ADMIN']}><DocumentReviewPage /></RoleGuard>} />
              <Route path="/app/admin/team" element={<RoleGuard allowedRoles={['ADMIN']}><TeamManagementPage /></RoleGuard>} />
              <Route path="/app/admin/notifications" element={<RoleGuard allowedRoles={['ADMIN']}><NotificationsPage /></RoleGuard>} />
              <Route path="/app/admin/settings" element={<RoleGuard allowedRoles={['ADMIN']}><SettingsPage /></RoleGuard>} />
              <Route path="/app/admin/activity-logs" element={<RoleGuard allowedRoles={['ADMIN']}><AuditLogsPage title="Operational Activity Logs" /></RoleGuard>} />

              {/* 3. ACCOUNTANT ROUTES */}
              <Route path="/app/accountant/dashboard" element={<RoleGuard allowedRoles={['ACCOUNTANT']}><AccountantDashboardPage /></RoleGuard>} />
              <Route path="/app/accountant/sales-invoices" element={<RoleGuard allowedRoles={['ACCOUNTANT']}><InvoicesPage /></RoleGuard>} />
              <Route path="/app/accountant/purchase-invoices" element={<RoleGuard allowedRoles={['ACCOUNTANT']}><InvoicesPage /></RoleGuard>} />
              <Route path="/app/accountant/invoices/new" element={<RoleGuard allowedRoles={['ACCOUNTANT']}><CreateInvoicePage /></RoleGuard>} />
              <Route path="/app/accountant/invoices/:id" element={<RoleGuard allowedRoles={['ACCOUNTANT']}><InvoiceDetailPage /></RoleGuard>} />
              <Route path="/app/accountant/payments" element={<RoleGuard allowedRoles={['ACCOUNTANT']}><PaymentsPage /></RoleGuard>} />
              <Route path="/app/accountant/receivables" element={<RoleGuard allowedRoles={['ACCOUNTANT']}><ReceivablesPayablesPage mode="receivables" /></RoleGuard>} />
              <Route path="/app/accountant/payables" element={<RoleGuard allowedRoles={['ACCOUNTANT']}><ReceivablesPayablesPage mode="payables" /></RoleGuard>} />
              <Route path="/app/accountant/expenses" element={<RoleGuard allowedRoles={['ACCOUNTANT']}><ExpensesPage /></RoleGuard>} />
              <Route path="/app/accountant/cash-flow" element={<RoleGuard allowedRoles={['ACCOUNTANT']}><CashFlowPage /></RoleGuard>} />
              <Route path="/app/accountant/reports" element={<RoleGuard allowedRoles={['ACCOUNTANT']}><AnalyticsPage /></RoleGuard>} />
              <Route path="/app/accountant/tax-reports" element={<RoleGuard allowedRoles={['ACCOUNTANT']}><TaxGstReportsPage /></RoleGuard>} />
              <Route path="/app/accountant/documents" element={<RoleGuard allowedRoles={['ACCOUNTANT']}><DocumentReviewPage /></RoleGuard>} />
              <Route path="/app/accountant/assistant" element={<RoleGuard allowedRoles={['ACCOUNTANT']}><AIAssistantPage /></RoleGuard>} />
              <Route path="/app/accountant/notifications" element={<RoleGuard allowedRoles={['ACCOUNTANT']}><NotificationsPage /></RoleGuard>} />
              <Route path="/app/accountant/profile" element={<RoleGuard allowedRoles={['ACCOUNTANT']}><SettingsPage /></RoleGuard>} />

              {/* 4. EMPLOYEE ROUTES */}
              <Route path="/app/employee/dashboard" element={<RoleGuard allowedRoles={['EMPLOYEE']}><EmployeeDashboardPage /></RoleGuard>} />
              <Route path="/app/employee/tasks" element={<RoleGuard allowedRoles={['EMPLOYEE']}><TasksPage /></RoleGuard>} />
              <Route path="/app/employee/customers" element={<RoleGuard allowedRoles={['EMPLOYEE']}><PermissionGuard permission="CUSTOMER_VIEW"><CustomersPage /></PermissionGuard></RoleGuard>} />
              <Route path="/app/employee/invoices" element={<RoleGuard allowedRoles={['EMPLOYEE']}><PermissionGuard permission="INVOICE_VIEW"><InvoicesPage /></PermissionGuard></RoleGuard>} />
              <Route path="/app/employee/invoices/new" element={<RoleGuard allowedRoles={['EMPLOYEE']}><PermissionGuard permission="INVOICE_CREATE"><CreateInvoicePage /></PermissionGuard></RoleGuard>} />
              <Route path="/app/employee/invoices/:id" element={<RoleGuard allowedRoles={['EMPLOYEE']}><PermissionGuard permission="INVOICE_VIEW"><InvoiceDetailPage /></PermissionGuard></RoleGuard>} />
              <Route path="/app/employee/payments" element={<RoleGuard allowedRoles={['EMPLOYEE']}><PermissionGuard permission="PAYMENT_VIEW"><PaymentsPage /></PermissionGuard></RoleGuard>} />
              <Route path="/app/employee/expenses" element={<RoleGuard allowedRoles={['EMPLOYEE']}><PermissionGuard permission="EXPENSE_SUBMIT"><ExpensesPage /></PermissionGuard></RoleGuard>} />
              <Route path="/app/employee/documents" element={<RoleGuard allowedRoles={['EMPLOYEE']}><PermissionGuard permission="DOCUMENTS_VIEW"><DocumentReviewPage /></PermissionGuard></RoleGuard>} />
              <Route path="/app/employee/assistant" element={<RoleGuard allowedRoles={['EMPLOYEE']}><PermissionGuard permission="AI_LIMITED"><AIAssistantPage /></PermissionGuard></RoleGuard>} />
              <Route path="/app/employee/notifications" element={<RoleGuard allowedRoles={['EMPLOYEE']}><NotificationsPage /></RoleGuard>} />
              <Route path="/app/employee/profile" element={<RoleGuard allowedRoles={['EMPLOYEE']}><SettingsPage /></RoleGuard>} />
            </Route>

            {/* 5. PLATFORM SUPER ADMIN LAYOUT & ROUTES */}
            <Route
              path="/app/super-admin"
              element={
                <RoleGuard allowedRoles={['SUPER_ADMIN']}>
                  <SuperAdminLayout />
                </RoleGuard>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<SuperAdminDashboardPage />} />
              <Route path="businesses" element={<PlatformBusinessesPage />} />
              <Route path="users" element={<PlatformModulePage moduleKey="users" />} />
              <Route path="plans" element={<PlatformModulePage moduleKey="plans" />} />
              <Route path="subscriptions" element={<PlatformModulePage moduleKey="subscriptions" />} />
              <Route path="billing" element={<PlatformModulePage moduleKey="billing" />} />
              <Route path="revenue" element={<PlatformModulePage moduleKey="revenue" />} />
              <Route path="ai-usage" element={<PlatformModulePage moduleKey="ai-usage" />} />
              <Route path="ai-models" element={<PlatformModulePage moduleKey="ai-models" />} />
              <Route path="system-health" element={<PlatformModulePage moduleKey="system-health" />} />
              <Route path="notifications" element={<PlatformModulePage moduleKey="notifications" />} />
              <Route path="support" element={<PlatformModulePage moduleKey="support" />} />
              <Route path="audit-logs" element={<AuditLogsPage title="Security & Platform Audit Logs" />} />
              <Route path="features" element={<PlatformModulePage moduleKey="features" />} />
              <Route path="settings" element={<PlatformModulePage moduleKey="settings" />} />
            </Route>

            <Route path="*" element={<ErrorStatesPage defaultMode="404" />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}

export default App
