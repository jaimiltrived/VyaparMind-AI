export type UserRole = 'OWNER' | 'ADMIN' | 'ACCOUNTANT' | 'EMPLOYEE' | 'SUPER_ADMIN'

export type Permission =
  | 'DASHBOARD_FULL'
  | 'DASHBOARD_FINANCIAL'
  | 'DASHBOARD_ASSIGNED'
  | 'DASHBOARD_PLATFORM'
  | 'INVOICE_VIEW'
  | 'INVOICE_CREATE'
  | 'INVOICE_EDIT'
  | 'INVOICE_APPROVE'
  | 'INVOICE_DELETE'
  | 'PAYMENT_VIEW'
  | 'PAYMENT_CREATE'
  | 'PAYMENT_RECONCILE'
  | 'CUSTOMER_VIEW'
  | 'CUSTOMER_MANAGE'
  | 'SUPPLIER_VIEW'
  | 'SUPPLIER_MANAGE'
  | 'EXPENSE_VIEW'
  | 'EXPENSE_SUBMIT'
  | 'EXPENSE_APPROVE'
  | 'CASHFLOW_VIEW'
  | 'ANALYTICS_FULL'
  | 'ANALYTICS_FINANCIAL'
  | 'TAX_REPORTS_VIEW'
  | 'AI_FULL'
  | 'AI_FINANCIAL'
  | 'AI_LIMITED'
  | 'DOCUMENTS_VIEW'
  | 'DOCUMENTS_UPLOAD'
  | 'TEAM_MANAGE'
  | 'ROLES_MANAGE'
  | 'SUBSCRIPTION_MANAGE'
  | 'BUSINESS_SETTINGS_FULL'
  | 'BUSINESS_SETTINGS_LIMITED'
  | 'AUDIT_LOGS_FULL'
  | 'AUDIT_LOGS_OPERATIONAL'
  | 'TASKS_VIEW'
  | 'PLATFORM_MANAGE'

export interface UserProfile {
  id: string
  name: string
  email: string
  phone: string
  role: UserRole
  permissions: Permission[]
  avatarUrl?: string
  emailVerified: boolean
}

export interface BusinessAccount {
  id: string
  name: string
  gstin: string
  address: string
  industry: string
  currency: 'INR'
  fiscalYearStart: string
  logoInitials: string
  onboardingCompleted: boolean
  roleForUser: Exclude<UserRole, 'SUPER_ADMIN'>
}

export type InvoiceStatus = 'Paid' | 'Pending' | 'Overdue' | 'Draft'
export type InvoiceKind = 'Sales' | 'Purchase'

export interface InvoiceLineItem {
  id: string
  description: string
  hsnSac?: string
  quantity: number
  unitPrice: number
  gstRate: number
}

export interface Invoice {
  id: string
  businessId: string
  invoiceNumber: string
  kind: InvoiceKind
  partyId: string
  partyName: string
  partyGstin?: string
  invoiceDate: string
  dueDate: string
  items: InvoiceLineItem[]
  discount: number
  subtotal: number
  gstAmount: number
  totalAmount: number
  paidAmount: number
  status: InvoiceStatus
  createdByUserId?: string
  notes?: string
  terms?: string
  documentName?: string
  auditLog: {
    id: string
    action: string
    actor: string
    timestamp: string
  }[]
}

export type PaymentDirection = 'Incoming' | 'Outgoing'
export type PaymentMethod = 'UPI' | 'NEFT/RTGS' | 'Bank Transfer' | 'Card' | 'Cash' | 'Cheque'
export type PaymentStatus = 'Completed' | 'Pending' | 'Failed'

export interface Payment {
  id: string
  businessId: string
  transactionId: string
  direction: PaymentDirection
  partyId: string
  partyName: string
  invoiceId?: string
  invoiceNumber?: string
  amount: number
  method: PaymentMethod
  date: string
  status: PaymentStatus
  reconciled?: boolean
  referenceNote?: string
}

export interface Customer {
  id: string
  businessId: string
  name: string
  contactPerson: string
  phone: string
  email: string
  gstin: string
  billingAddress: string
  totalPurchases: number
  outstandingAmount: number
  lastTransaction: string
  status: 'Active' | 'Inactive'
  paymentBehaviour: 'On-Time' | 'Occasional Delay' | 'Frequent Late Payer'
  avgPaymentDays: number
  assignedToUserId?: string
  aiSummary: string
  notes?: string
}

export interface SupplierQuotation {
  id: string
  item: string
  quotedPrice: number
  deliveryDays: number
  qualityRating: number
  validUntil: string
}

export interface Supplier {
  id: string
  businessId: string
  name: string
  contactPerson: string
  phone: string
  email: string
  gstin: string
  address: string
  totalPurchases: number
  outstandingAmount: number
  nextDueDate?: string
  status: 'Active' | 'Inactive'
  onTimeDeliveryRate: number
  quotations: SupplierQuotation[]
  documents: string[]
}

export type ExpenseCategory =
  | 'Rent'
  | 'Salaries'
  | 'Electricity'
  | 'Transportation'
  | 'Inventory'
  | 'Marketing'
  | 'Software'
  | 'Maintenance'
  | 'Other'

export interface Expense {
  id: string
  businessId: string
  title: string
  category: ExpenseCategory
  amount: number
  paymentMethod: PaymentMethod
  date: string
  vendor?: string
  submittedByUserId?: string
  status: 'Approved' | 'Pending Review'
  receiptName?: string
  notes?: string
  aiFlag?: {
    type: 'Unusual Spend' | 'Possible Duplicate' | 'MoM Spike'
    message: string
  }
}

export type NotificationType = 'overdue' | 'payment' | 'ai_warning' | 'document' | 'task' | 'platform'

export interface AppNotification {
  id: string
  businessId: string
  type: NotificationType
  title: string
  description: string
  timestamp: string
  read: boolean
  targetRoles?: UserRole[]
  actionPath?: string
}

export interface ExtractedDocumentField {
  key: string
  label: string
  value: string
  confidence: number
}

export interface DocumentReviewItem {
  id: string
  businessId: string
  fileName: string
  fileType: 'PDF' | 'JPG' | 'PNG'
  uploadedAt: string
  status: 'Needs Review' | 'Approved' | 'Rejected'
  duplicateWarning?: string
  overallConfidence: number
  fields: ExtractedDocumentField[]
  lineItems: {
    description: string
    quantity: number
    unitPrice: number
    gstRate: number
  }[]
}

export interface TeamMember {
  id: string
  name: string
  email: string
  role: Exclude<UserRole, 'SUPER_ADMIN'>
  status: 'Active' | 'Invited'
  lastActive: string
  customPermissions?: Permission[]
}

export interface EmployeeTask {
  id: string
  businessId: string
  title: string
  customerName?: string
  dueDate: string
  priority: 'High' | 'Medium' | 'Low'
  status: 'Pending' | 'In Progress' | 'Completed'
  assignedToUserId: string
}

export interface AuditLogEntry {
  id: string
  businessId: string
  actor: string
  role: UserRole
  action: string
  module: string
  timestamp: string
  scope: 'business' | 'operational' | 'financial' | 'platform'
}

export interface PlatformBusinessRecord {
  id: string
  name: string
  ownerName: string
  ownerEmail: string
  plan: 'Starter' | 'Professional' | 'Business'
  status: 'Active' | 'Trial' | 'Suspended'
  usersCount: number
  mrr: number
  joinedAt: string
}
