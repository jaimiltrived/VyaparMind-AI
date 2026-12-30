import React, { createContext, useContext, useMemo, useState } from 'react'
import type {
  AppNotification,
  AuditLogEntry,
  BusinessAccount,
  Customer,
  DocumentReviewItem,
  EmployeeTask,
  Expense,
  Invoice,
  Payment,
  Permission,
  PlatformBusinessRecord,
  Supplier,
  TeamMember,
  UserProfile,
  UserRole,
} from '@/types'
import { ROLE_DEFAULT_PERMISSIONS, ROLE_LABELS } from '@/auth/permissions'
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_BUSINESSES,
  INITIAL_CUSTOMERS,
  INITIAL_DOC_REVIEWS,
  INITIAL_EXPENSES,
  INITIAL_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_PLATFORM_BUSINESSES,
  INITIAL_SUPPLIERS,
  INITIAL_TASKS,
  INITIAL_TEAM,
  INITIAL_USER,
} from '@/services/mockData'

export interface ToastMessage {
  id: string
  title: string
  description?: string
  variant?: 'default' | 'success' | 'warning' | 'error'
}

interface AppContextValue {
  isAuthenticated: boolean
  user: UserProfile
  role: UserRole
  permissions: Permission[]
  businesses: BusinessAccount[]
  activeBusiness: BusinessAccount
  customers: Customer[]
  suppliers: Supplier[]
  invoices: Invoice[]
  payments: Payment[]
  expenses: Expense[]
  notifications: AppNotification[]
  documentReviews: DocumentReviewItem[]
  teamMembers: TeamMember[]
  tasks: EmployeeTask[]
  auditLogs: AuditLogEntry[]
  platformBusinesses: PlatformBusinessRecord[]
  toasts: ToastMessage[]
  login: (email: string, role?: UserRole) => void
  logout: () => void
  switchRole: (role: UserRole) => void
  switchBusiness: (businessId: string) => void
  createBusiness: (biz: Omit<BusinessAccount, 'id' | 'logoInitials' | 'currency' | 'roleForUser'>) => void
  updateBusiness: (updates: Partial<BusinessAccount>) => void
  updateUser: (updates: Partial<UserProfile>) => void
  addInvoice: (invoice: Omit<Invoice, 'id' | 'businessId' | 'auditLog'>) => Invoice
  updateInvoiceStatus: (invoiceId: string, status: Invoice['status']) => void
  recordPayment: (payment: Omit<Payment, 'id' | 'businessId' | 'transactionId'>) => void
  reconcilePayment: (paymentId: string) => void
  addCustomer: (customer: Omit<Customer, 'id' | 'businessId'>) => void
  addSupplier: (supplier: Omit<Supplier, 'id' | 'businessId'>) => void
  addExpense: (expense: Omit<Expense, 'id' | 'businessId'>) => void
  approveExpense: (expenseId: string) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  updateDocumentReview: (id: string, status: 'Approved' | 'Rejected') => void
  addDocumentReview: (doc: Omit<DocumentReviewItem, 'id' | 'businessId'>) => void
  inviteTeamMember: (name: string, email: string, role: Exclude<UserRole, 'SUPER_ADMIN'>) => void
  removeTeamMember: (id: string) => void
  updateMemberRole: (id: string, role: Exclude<UserRole, 'SUPER_ADMIN'>) => void
  updateTaskStatus: (taskId: string, status: EmployeeTask['status']) => void
  logAuditEvent: (action: string, module: string, scope?: AuditLogEntry['scope']) => void
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void
  dismissToast: (id: string) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(true)
  const [user, setUser] = useState<UserProfile>(INITIAL_USER)
  const [businesses, setBusinesses] = useState<BusinessAccount[]>(INITIAL_BUSINESSES)
  const [activeBusinessId, setActiveBusinessId] = useState<string>(INITIAL_BUSINESSES[0].id)

  const [allCustomers, setAllCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS)
  const [allSuppliers, setAllSuppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS)
  const [allInvoices, setAllInvoices] = useState<Invoice[]>(INITIAL_INVOICES)
  const [allPayments, setAllPayments] = useState<Payment[]>(INITIAL_PAYMENTS)
  const [allExpenses, setAllExpenses] = useState<Expense[]>(INITIAL_EXPENSES)
  const [allNotifications, setAllNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS)
  const [allDocReviews, setAllDocReviews] = useState<DocumentReviewItem[]>(INITIAL_DOC_REVIEWS)
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(INITIAL_TEAM)
  const [allTasks, setAllTasks] = useState<EmployeeTask[]>(INITIAL_TASKS)
  const [allAuditLogs, setAllAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS)
  const [platformBusinesses] = useState<PlatformBusinessRecord[]>(INITIAL_PLATFORM_BUSINESSES)
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const activeBusiness = useMemo(
    () => businesses.find((b) => b.id === activeBusinessId) ?? businesses[0],
    [businesses, activeBusinessId]
  )

  const customers = useMemo(
    () => allCustomers.filter((c) => c.businessId === activeBusiness.id),
    [allCustomers, activeBusiness.id]
  )
  const suppliers = useMemo(
    () => allSuppliers.filter((s) => s.businessId === activeBusiness.id),
    [allSuppliers, activeBusiness.id]
  )
  const invoices = useMemo(
    () => allInvoices.filter((i) => i.businessId === activeBusiness.id),
    [allInvoices, activeBusiness.id]
  )
  const payments = useMemo(
    () => allPayments.filter((p) => p.businessId === activeBusiness.id),
    [allPayments, activeBusiness.id]
  )
  const expenses = useMemo(
    () => allExpenses.filter((e) => e.businessId === activeBusiness.id),
    [allExpenses, activeBusiness.id]
  )
  const notifications = useMemo(
    () => allNotifications.filter((n) => n.businessId === activeBusiness.id),
    [allNotifications, activeBusiness.id]
  )
  const documentReviews = useMemo(
    () => allDocReviews.filter((d) => d.businessId === activeBusiness.id),
    [allDocReviews, activeBusiness.id]
  )
  const tasks = useMemo(
    () => allTasks.filter((t) => t.businessId === activeBusiness.id),
    [allTasks, activeBusiness.id]
  )
  const auditLogs = useMemo(
    () => allAuditLogs.filter((a) => a.businessId === activeBusiness.id || user.role === 'SUPER_ADMIN'),
    [allAuditLogs, activeBusiness.id, user.role]
  )

  const pushToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setToasts((prev) => [...prev, { ...toast, id }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3800)
  }

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  const logAuditEvent = (action: string, module: string, scope: AuditLogEntry['scope'] = 'operational') => {
    const entry: AuditLogEntry = {
      id: `aud-${Date.now()}`,
      businessId: activeBusiness.id,
      actor: user.name,
      role: user.role,
      action,
      module,
      timestamp: new Date().toLocaleString('en-IN'),
      scope,
    }
    setAllAuditLogs((prev) => [entry, ...prev])
  }

  const login = (email: string, role?: UserRole) => {
    const targetRole = role ?? user.role
    setUser((prev) => ({
      ...prev,
      email,
      role: targetRole,
      permissions: ROLE_DEFAULT_PERMISSIONS[targetRole],
    }))
    setIsAuthenticated(true)
    pushToast({ title: 'Signed in', description: `${ROLE_LABELS[targetRole]} • ${email}`, variant: 'success' })
  }

  const logout = () => {
    setIsAuthenticated(false)
    pushToast({ title: 'Signed out', description: 'Your session has been ended.' })
  }

  const switchRole = (role: UserRole) => {
    setUser((prev) => ({
      ...prev,
      role,
      permissions: ROLE_DEFAULT_PERMISSIONS[role],
    }))
    pushToast({
      title: `Switched to ${ROLE_LABELS[role]}`,
      description: 'Navigation, dashboard, and permissions updated.',
      variant: 'success',
    })
  }

  const switchBusiness = (businessId: string) => {
    setActiveBusinessId(businessId)
    const target = businesses.find((b) => b.id === businessId)
    if (target) {
      setUser((prev) => ({
        ...prev,
        role: target.roleForUser,
        permissions: ROLE_DEFAULT_PERMISSIONS[target.roleForUser],
      }))
      pushToast({
        title: 'Workspace switched',
        description: `${target.name} (${ROLE_LABELS[target.roleForUser]})`,
        variant: 'success',
      })
    }
  }

  const createBusiness = (biz: Omit<BusinessAccount, 'id' | 'logoInitials' | 'currency' | 'roleForUser'>) => {
    const initials =
      biz.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('') || 'VM'
    const newBiz: BusinessAccount = {
      ...biz,
      id: `biz-${Date.now()}`,
      currency: 'INR',
      logoInitials: initials,
      roleForUser: 'OWNER',
    }
    setBusinesses((prev) => [...prev, newBiz])
    setActiveBusinessId(newBiz.id)
    setUser((prev) => ({
      ...prev,
      role: 'OWNER',
      permissions: ROLE_DEFAULT_PERMISSIONS.OWNER,
    }))
    pushToast({ title: 'Business workspace created', description: `${newBiz.name} is ready.`, variant: 'success' })
  }

  const updateBusiness = (updates: Partial<BusinessAccount>) => {
    setBusinesses((prev) => prev.map((b) => (b.id === activeBusiness.id ? { ...b, ...updates } : b)))
    logAuditEvent('Updated business profile', 'Business Settings', 'business')
    pushToast({ title: 'Business details updated', variant: 'success' })
  }

  const updateUser = (updates: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...updates }))
    pushToast({ title: 'Profile updated', variant: 'success' })
  }

  const addInvoice = (invoiceData: Omit<Invoice, 'id' | 'businessId' | 'auditLog'>): Invoice => {
    const newInv: Invoice = {
      ...invoiceData,
      id: `inv-${Date.now()}`,
      businessId: activeBusiness.id,
      createdByUserId: user.id,
      auditLog: [
        {
          id: `a-${Date.now()}`,
          action: `Invoice ${invoiceData.status === 'Draft' ? 'saved as draft' : 'created'}`,
          actor: user.name,
          timestamp: new Date().toLocaleString('en-IN'),
        },
      ],
    }
    setAllInvoices((prev) => [newInv, ...prev])
    logAuditEvent(`Created ${newInv.kind} invoice ${newInv.invoiceNumber}`, 'Invoices', 'financial')
    pushToast({
      title: `Invoice ${newInv.invoiceNumber} ${newInv.status === 'Draft' ? 'saved' : 'created'}`,
      description: `${newInv.partyName} • ₹${newInv.totalAmount.toLocaleString('en-IN')}`,
      variant: 'success',
    })
    return newInv
  }

  const updateInvoiceStatus = (invoiceId: string, status: Invoice['status']) => {
    setAllInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status,
              paidAmount: status === 'Paid' ? inv.totalAmount : inv.paidAmount,
              auditLog: [
                ...inv.auditLog,
                {
                  id: `a-${Date.now()}`,
                  action: `Status updated to ${status}`,
                  actor: user.name,
                  timestamp: new Date().toLocaleString('en-IN'),
                },
              ],
            }
          : inv
      )
    )
    logAuditEvent(`Marked invoice status as ${status}`, 'Invoices', 'financial')
    pushToast({ title: `Invoice marked as ${status}`, variant: 'success' })
  }

  const recordPayment = (paymentData: Omit<Payment, 'id' | 'businessId' | 'transactionId'>) => {
    const txId = `PAY-${1005 + allPayments.length}`
    const newPayment: Payment = {
      ...paymentData,
      id: `pay-${Date.now()}`,
      businessId: activeBusiness.id,
      transactionId: txId,
      reconciled: user.role === 'ACCOUNTANT',
    }
    setAllPayments((prev) => [newPayment, ...prev])

    if (paymentData.invoiceId && paymentData.status === 'Completed') {
      setAllInvoices((prev) =>
        prev.map((inv) => {
          if (inv.id !== paymentData.invoiceId) return inv
          const nextPaid = Math.min(inv.totalAmount, inv.paidAmount + paymentData.amount)
          const nextStatus = nextPaid >= inv.totalAmount ? 'Paid' : inv.status
          return {
            ...inv,
            paidAmount: nextPaid,
            status: nextStatus,
            auditLog: [
              ...inv.auditLog,
              {
                id: `a-${Date.now()}`,
                action: `Payment ${txId} of ₹${paymentData.amount.toLocaleString('en-IN')} recorded (${paymentData.method})`,
                actor: user.name,
                timestamp: new Date().toLocaleString('en-IN'),
              },
            ],
          }
        })
      )
    }

    logAuditEvent(`Recorded payment ${txId} (${paymentData.direction})`, 'Payments', 'financial')
    pushToast({
      title: `Payment ${txId} recorded`,
      description: `${paymentData.direction} • ₹${paymentData.amount.toLocaleString('en-IN')}`,
      variant: 'success',
    })
  }

  const reconcilePayment = (paymentId: string) => {
    setAllPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, reconciled: true } : p))
    )
    logAuditEvent('Reconciled payment entry', 'Payments', 'financial')
    pushToast({ title: 'Payment reconciled', variant: 'success' })
  }

  const addCustomer = (customerData: Omit<Customer, 'id' | 'businessId'>) => {
    const newCustomer: Customer = {
      ...customerData,
      id: `cust-${Date.now()}`,
      businessId: activeBusiness.id,
      assignedToUserId: user.id,
    }
    setAllCustomers((prev) => [newCustomer, ...prev])
    logAuditEvent(`Added customer ${newCustomer.name}`, 'Customers', 'operational')
    pushToast({ title: 'Customer added', description: newCustomer.name, variant: 'success' })
  }

  const addSupplier = (supplierData: Omit<Supplier, 'id' | 'businessId'>) => {
    const newSupplier: Supplier = {
      ...supplierData,
      id: `sup-${Date.now()}`,
      businessId: activeBusiness.id,
    }
    setAllSuppliers((prev) => [newSupplier, ...prev])
    logAuditEvent(`Added supplier ${newSupplier.name}`, 'Suppliers', 'operational')
    pushToast({ title: 'Supplier added', description: newSupplier.name, variant: 'success' })
  }

  const addExpense = (expenseData: Omit<Expense, 'id' | 'businessId'>) => {
    const newExpense: Expense = {
      ...expenseData,
      id: `exp-${Date.now()}`,
      businessId: activeBusiness.id,
      submittedByUserId: user.id,
    }
    setAllExpenses((prev) => [newExpense, ...prev])
    logAuditEvent(`Submitted expense ${newExpense.title}`, 'Expenses', 'financial')
    pushToast({
      title: 'Expense recorded',
      description: `${newExpense.title} • ₹${newExpense.amount.toLocaleString('en-IN')}`,
      variant: 'success',
    })
  }

  const approveExpense = (expenseId: string) => {
    setAllExpenses((prev) =>
      prev.map((e) => (e.id === expenseId ? { ...e, status: 'Approved', aiFlag: undefined } : e))
    )
    logAuditEvent('Approved flagged expense', 'Expenses', 'financial')
    pushToast({ title: 'Expense approved', variant: 'success' })
  }

  const markNotificationRead = (id: string) => {
    setAllNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  const markAllNotificationsRead = () => {
    setAllNotifications((prev) =>
      prev.map((n) => (n.businessId === activeBusiness.id ? { ...n, read: true } : n))
    )
    pushToast({ title: 'All notifications marked as read' })
  }

  const updateDocumentReview = (id: string, status: 'Approved' | 'Rejected') => {
    setAllDocReviews((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)))
    logAuditEvent(`Document ${status.toLowerCase()}`, 'Documents', 'operational')
    pushToast({
      title: `Document ${status.toLowerCase()}`,
      variant: status === 'Approved' ? 'success' : 'warning',
    })
  }

  const addDocumentReview = (doc: Omit<DocumentReviewItem, 'id' | 'businessId'>) => {
    const item: DocumentReviewItem = {
      ...doc,
      id: `doc-${Date.now()}`,
      businessId: activeBusiness.id,
    }
    setAllDocReviews((prev) => [item, ...prev])
    pushToast({ title: 'Document extracted', description: `${doc.fileName} is ready for review.`, variant: 'success' })
  }

  const inviteTeamMember = (name: string, email: string, role: Exclude<UserRole, 'SUPER_ADMIN'>) => {
    const member: TeamMember = {
      id: `tm-${Date.now()}`,
      name,
      email,
      role,
      status: 'Invited',
      lastActive: 'Invite sent',
    }
    setTeamMembers((prev) => [...prev, member])
    logAuditEvent(`Invited ${email} as ${role}`, 'Team Management', 'business')
    pushToast({ title: 'Invitation sent', description: `${email} invited as ${role}`, variant: 'success' })
  }

  const removeTeamMember = (id: string) => {
    setTeamMembers((prev) => prev.filter((m) => m.id !== id))
    logAuditEvent('Removed team member', 'Team Management', 'business')
    pushToast({ title: 'Team member removed' })
  }

  const updateMemberRole = (id: string, role: Exclude<UserRole, 'SUPER_ADMIN'>) => {
    setTeamMembers((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)))
    logAuditEvent(`Changed team member role to ${role}`, 'Roles & Permissions', 'business')
    pushToast({ title: `Role updated to ${ROLE_LABELS[role]}`, variant: 'success' })
  }

  const updateTaskStatus = (taskId: string, status: EmployeeTask['status']) => {
    setAllTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status } : t)))
    logAuditEvent(`Updated task status to ${status}`, 'My Tasks', 'operational')
    pushToast({ title: `Task marked as ${status}`, variant: 'success' })
  }

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        user,
        role: user.role,
        permissions: user.permissions,
        businesses,
        activeBusiness,
        customers,
        suppliers,
        invoices,
        payments,
        expenses,
        notifications,
        documentReviews,
        teamMembers,
        tasks,
        auditLogs,
        platformBusinesses,
        toasts,
        login,
        logout,
        switchRole,
        switchBusiness,
        createBusiness,
        updateBusiness,
        updateUser,
        addInvoice,
        updateInvoiceStatus,
        recordPayment,
        reconcilePayment,
        addCustomer,
        addSupplier,
        addExpense,
        approveExpense,
        markNotificationRead,
        markAllNotificationsRead,
        updateDocumentReview,
        addDocumentReview,
        inviteTeamMember,
        removeTeamMember,
        updateMemberRole,
        updateTaskStatus,
        logAuditEvent,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
