package com.example.VyaparMind.Config;

import com.example.VyaparMind.Entity.Role;

import java.util.EnumSet;
import java.util.Set;

public final class RolePermissions {

    private static final Set<Permission> OWNER_PERMISSIONS = EnumSet.allOf(Permission.class);

    private static final Set<Permission> ADMIN_PERMISSIONS = EnumSet.of(
            Permission.BUSINESS_READ,
            Permission.MEMBERS_READ,
            Permission.MEMBERS_MANAGE,
            Permission.CUSTOMERS_READ,
            Permission.CUSTOMERS_WRITE,
            Permission.CUSTOMERS_ARCHIVE,
            Permission.SUPPLIERS_READ,
            Permission.SUPPLIERS_WRITE,
            Permission.SUPPLIERS_ARCHIVE,
            Permission.PRODUCTS_READ,
            Permission.PRODUCTS_WRITE,
            Permission.PRODUCTS_ARCHIVE,
            Permission.INVOICE_CREATE,
            Permission.INVOICE_APPROVE,
            Permission.INVOICE_CANCEL,
            Permission.PAYMENT_RECORD,
            Permission.PAYMENT_REVERSE,
            Permission.EXPENSE_READ,
            Permission.EXPENSE_WRITE,
            Permission.DASHBOARD_READ,
            Permission.CASHFLOW_READ,
            Permission.IMPORT_DATA,
            Permission.EXPORT_DATA
    );

    private static final Set<Permission> ACCOUNTANT_PERMISSIONS = EnumSet.of(
            Permission.BUSINESS_READ,
            Permission.CUSTOMERS_READ,
            Permission.CUSTOMERS_WRITE,
            Permission.CUSTOMERS_ARCHIVE,
            Permission.SUPPLIERS_READ,
            Permission.SUPPLIERS_WRITE,
            Permission.SUPPLIERS_ARCHIVE,
            Permission.PRODUCTS_READ,
            Permission.PRODUCTS_WRITE,
            Permission.PRODUCTS_ARCHIVE,
            Permission.INVOICE_CREATE,
            Permission.INVOICE_APPROVE,
            Permission.INVOICE_CANCEL,
            Permission.PAYMENT_RECORD,
            Permission.PAYMENT_REVERSE,
            Permission.EXPENSE_READ,
            Permission.EXPENSE_WRITE,
            Permission.DASHBOARD_READ,
            Permission.CASHFLOW_READ,
            Permission.IMPORT_DATA,
            Permission.EXPORT_DATA
    );

    private static final Set<Permission> EMPLOYEE_PERMISSIONS = EnumSet.of(
            Permission.CUSTOMERS_READ,
            Permission.CUSTOMERS_WRITE,
            Permission.SUPPLIERS_READ,
            Permission.SUPPLIERS_WRITE,
            Permission.PRODUCTS_READ,
            Permission.PRODUCTS_WRITE,
            Permission.INVOICE_CREATE
    );

    private RolePermissions() {
    }

    public static Set<Permission> permissionsFor(Role role) {
        return switch (role) {
            case BUSINESS_OWNER -> OWNER_PERMISSIONS;
            case BUSINESS_ADMIN -> ADMIN_PERMISSIONS;
            case ACCOUNTANT -> ACCOUNTANT_PERMISSIONS;
            case EMPLOYEE -> EMPLOYEE_PERMISSIONS;
        };
    }
}
