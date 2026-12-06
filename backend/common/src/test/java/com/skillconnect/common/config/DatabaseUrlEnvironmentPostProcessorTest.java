package com.skillconnect.common.config;

import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class DatabaseUrlEnvironmentPostProcessorTest {

    @Test
    void convertsNeonStyleUrl() {
        Map<String, Object> props = DatabaseUrlEnvironmentPostProcessor.toDataSourceProperties(
                "postgresql://neondb_owner:p%40ss:word@ep-cool-1234.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require");

        assertThat(props).containsEntry("spring.datasource.url",
                        "jdbc:postgresql://ep-cool-1234.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channelBinding=require")
                .containsEntry("spring.datasource.username", "neondb_owner")
                .containsEntry("spring.datasource.password", "p@ss:word");
    }

    @Test
    void keepsPortAndAcceptsPostgresScheme() {
        Map<String, Object> props = DatabaseUrlEnvironmentPostProcessor.toDataSourceProperties(
                "postgres://app:secret@db.example.com:6543/skillconnect");

        assertThat(props).containsEntry("spring.datasource.url", "jdbc:postgresql://db.example.com:6543/skillconnect")
                .containsEntry("spring.datasource.password", "secret");
    }

    @Test
    void jdbcUrlIsUsedAsIs() {
        assertThat(DatabaseUrlEnvironmentPostProcessor.toDataSourceProperties("jdbc:postgresql://localhost/x"))
                .containsOnly(Map.entry("spring.datasource.url", "jdbc:postgresql://localhost/x"));
    }

    @Test
    void overridesApplicationSettingsOnlyWhenSet() {
        MockEnvironment env = new MockEnvironment().withProperty("spring.datasource.url", "jdbc:postgresql://localhost/default");
        new DatabaseUrlEnvironmentPostProcessor().postProcessEnvironment(env, null);
        assertThat(env.getProperty("spring.datasource.url")).isEqualTo("jdbc:postgresql://localhost/default");

        env.setProperty("DATABASE_URL", "postgresql://u:p@cloud-host/db");
        new DatabaseUrlEnvironmentPostProcessor().postProcessEnvironment(env, null);
        assertThat(env.getProperty("spring.datasource.url")).isEqualTo("jdbc:postgresql://cloud-host/db");
        assertThat(env.getProperty("spring.datasource.username")).isEqualTo("u");
    }

    @Test
    void rejectsOtherDatabases() {
        assertThatThrownBy(() -> DatabaseUrlEnvironmentPostProcessor.toDataSourceProperties("mysql://u:p@h/db"))
                .isInstanceOf(IllegalArgumentException.class);
    }
}
