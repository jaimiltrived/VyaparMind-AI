import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useApp } from '@/context/AppContext'
import { hasPermission } from '@/auth/permissions'
import { ErrorStatesPage } from '@/pages/ErrorStatesPage'
import type { Permission, UserRole } from '@/types'

export function ProtectedRoute() {
  const { isAuthenticated } = useApp()
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}

export function RoleGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[]
  children: React.ReactNode
}) {
  const { role } = useApp()
  if (!allowedRoles.includes(role)) {
    return <ErrorStatesPage defaultMode="403" />
  }
  return <>{children}</>
}

export function PermissionGuard({
  permission,
  children,
  fallback,
}: {
  permission: Permission | Permission[]
  children: React.ReactNode
  fallback?: React.ReactNode
}) {
  const { permissions } = useApp()
  if (!hasPermission(permissions, permission)) {
    return fallback ? <>{fallback}</> : <ErrorStatesPage defaultMode="403" />
  }
  return <>{children}</>
}
