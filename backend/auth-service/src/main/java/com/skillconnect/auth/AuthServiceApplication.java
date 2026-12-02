package com.skillconnect.auth;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/** Auth Service: registers users, logs them in and issues JWTs. Runs on port 8081. */
@SpringBootApplication(scanBasePackages = "com.skillconnect")
public class AuthServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(AuthServiceApplication.class, args);
    }
}
