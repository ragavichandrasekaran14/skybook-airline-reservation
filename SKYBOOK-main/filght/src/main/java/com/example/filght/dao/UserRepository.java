package com.example.filght.dao;

import com.example.filght.bean.Role;
import com.example.filght.bean.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    List<User> findAllByOrderByCreatedAtDesc();
    long countByRole(Role role);
}
