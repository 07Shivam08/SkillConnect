package com.skillconnect.gateway;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cloud.gateway.route.Route;
import org.springframework.cloud.gateway.route.RouteLocator;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/** The gateway starts and has one route per microservice, pointing at the configured address. */
@SpringBootTest
class GatewayRoutesTest {

    @Autowired
    private RouteLocator routeLocator;

    @Test
    void hasARouteForEveryService() {
        List<Route> routes = routeLocator.getRoutes().collectList().block();

        assertThat(routes).extracting(Route::getId)
                .containsExactlyInAnyOrder("auth-service", "course-service", "enrollment-service");
        assertThat(routes).filteredOn(r -> r.getId().equals("course-service"))
                .singleElement()
                .satisfies(r -> assertThat(r.getUri().toString()).isEqualTo("http://localhost:8082"));
    }
}
