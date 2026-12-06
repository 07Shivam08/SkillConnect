package com.skillconnect.common.config;

import org.springframework.boot.EnvironmentPostProcessor;
import org.springframework.boot.SpringApplication;
import org.springframework.core.Ordered;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/**
 * Lets a service be configured with a single {@code DATABASE_URL} environment variable, the format that
 * cloud databases such as Neon, Render and Railway hand out:
 *
 * <pre>postgresql://user:password@host:5432/dbname?sslmode=require</pre>
 *
 * It is turned into {@code spring.datasource.url / username / password}. A value that already starts with
 * {@code jdbc:} is used as the URL unchanged. When {@code DATABASE_URL} is not set nothing happens and the
 * normal {@code DB_URL / DB_USERNAME / DB_PASSWORD} settings apply.
 */
public class DatabaseUrlEnvironmentPostProcessor implements EnvironmentPostProcessor, Ordered {

    static final String DATABASE_URL = "DATABASE_URL";

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        String raw = environment.getProperty(DATABASE_URL);
        if (raw == null || raw.isBlank()) {
            return;
        }
        environment.getPropertySources().addFirst(new MapPropertySource("databaseUrl", toDataSourceProperties(raw)));
    }

    static Map<String, Object> toDataSourceProperties(String raw) {
        String value = raw.trim();
        Map<String, Object> properties = new LinkedHashMap<>();
        if (value.startsWith("jdbc:")) {
            properties.put("spring.datasource.url", value);
            return properties;
        }

        URI uri = URI.create(value);
        String scheme = uri.getScheme();
        if (!"postgres".equals(scheme) && !"postgresql".equals(scheme)) {
            throw new IllegalArgumentException("DATABASE_URL must start with postgresql:// or jdbc:postgresql://");
        }

        StringBuilder jdbc = new StringBuilder("jdbc:postgresql://").append(uri.getHost());
        if (uri.getPort() != -1) {
            jdbc.append(':').append(uri.getPort());
        }
        jdbc.append(uri.getRawPath() == null || uri.getRawPath().isEmpty() ? "/postgres" : uri.getRawPath());
        String query = convertQuery(uri.getRawQuery());
        if (!query.isEmpty()) {
            jdbc.append('?').append(query);
        }
        properties.put("spring.datasource.url", jdbc.toString());

        String userInfo = uri.getRawUserInfo();
        if (userInfo != null && !userInfo.isEmpty()) {
            int colon = userInfo.indexOf(':');
            properties.put("spring.datasource.username", decode(colon < 0 ? userInfo : userInfo.substring(0, colon)));
            if (colon >= 0) {
                properties.put("spring.datasource.password", decode(userInfo.substring(colon + 1)));
            }
        }
        return properties;
    }

    /** libpq option names -> PostgreSQL JDBC driver names (only channel_binding differs among the common ones). */
    private static String convertQuery(String rawQuery) {
        if (rawQuery == null || rawQuery.isBlank()) {
            return "";
        }
        return Stream.of(rawQuery.split("&"))
                .filter(part -> !part.isBlank())
                .map(part -> part.startsWith("channel_binding=") ? "channelBinding=" + part.substring(16) : part)
                .collect(Collectors.joining("&"));
    }

    private static String decode(String value) {
        return URLDecoder.decode(value, StandardCharsets.UTF_8);
    }

    @Override
    public int getOrder() {
        return Ordered.LOWEST_PRECEDENCE;
    }
}
