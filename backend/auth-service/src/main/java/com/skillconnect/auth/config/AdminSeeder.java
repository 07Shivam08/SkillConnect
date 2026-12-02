package com.skillconnect.auth.config;

import com.skillconnect.auth.entity.Role;
import com.skillconnect.auth.entity.User;
import com.skillconnect.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Locale;

/**
 * Creates the default admin (and a demo student) on first start-up so the app can be demonstrated
 * immediately. Values come from app.seed.* and can be changed with environment variables.
 */
@Component
public class AdminSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;
    private final boolean createDemoStudent;

    public AdminSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       @Value("${app.seed.admin-email}") String adminEmail,
                       @Value("${app.seed.admin-password}") String adminPassword,
                       @Value("${app.seed.demo-student:true}") boolean createDemoStudent) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail.toLowerCase(Locale.ROOT);
        this.adminPassword = adminPassword;
        this.createDemoStudent = createDemoStudent;
    }

    @Override
    public void run(ApplicationArguments args) {
        createIfMissing("SkillConnect Admin", adminEmail, adminPassword, Role.ADMIN);
        if (createDemoStudent) {
            createIfMissing("Demo Student", "student@skillconnect.com", "Student@123", Role.STUDENT);
        }
    }

    private void createIfMissing(String name, String email, String password, Role role) {
        if (!userRepository.existsByEmailIgnoreCase(email)) {
            userRepository.save(new User(name, email, passwordEncoder.encode(password), role));
            log.info("Seeded {} account: {}", role, email);
        }
    }
}
