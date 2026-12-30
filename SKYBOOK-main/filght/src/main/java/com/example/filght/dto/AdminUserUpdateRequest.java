package com.example.filght.dto;

import com.example.filght.bean.Role;

public class AdminUserUpdateRequest {
    private Role role;
    private Boolean active;

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public Boolean getActive() { return active; }
    public void setActive(Boolean active) { this.active = active; }
}
