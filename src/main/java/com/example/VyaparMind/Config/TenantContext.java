package com.example.VyaparMind.Config;

import com.example.VyaparMind.Entity.Role;

import java.util.Set;

public record TenantContext(
        Long userId,
        Long businessId,
        Role role,
        Set<Permission> permissions
) {
    public boolean hasPermission(Permission permission) {
        return permissions != null && permissions.contains(permission);
    }
}
