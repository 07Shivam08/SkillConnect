package com.skillconnect.common.security;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/** Registers the shared JWT beans. Picked up by component scanning of "com.skillconnect". */
@Configuration
@EnableConfigurationProperties(JwtProperties.class)
public class CommonSecurityConfiguration {

    @Bean
    public JwtService jwtService(JwtProperties properties) {
        return new JwtService(properties);
    }
}
