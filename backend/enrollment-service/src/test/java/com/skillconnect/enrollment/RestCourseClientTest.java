package com.skillconnect.enrollment;

import com.skillconnect.common.exception.ServiceUnavailableException;
import com.skillconnect.enrollment.client.CourseSummary;
import com.skillconnect.enrollment.client.RestCourseClient;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

/**
 * Checks the service-to-service call itself: the HTTP request the Enrollment Service sends to the
 * Course Service and how each kind of answer is handled. No real server is needed.
 */
class RestCourseClientTest {

    private MockRestServiceServer server;
    private RestCourseClient client;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder().baseUrl("http://course-service");
        server = MockRestServiceServer.bindTo(builder).build();
        client = new RestCourseClient(builder.build());
    }

    @Test
    void returnsCourseWhenItExists() {
        server.expect(requestTo("http://course-service/api/courses/5"))
                .andRespond(withSuccess("""
                        {"id":5,"title":"React","category":"Web Development","duration":"6 weeks",
                         "trainer":"Priya","fee":5499.00,"level":"BEGINNER","description":"ignored field"}
                        """, MediaType.APPLICATION_JSON));

        Optional<CourseSummary> course = client.findById(5L);

        assertThat(course).hasValueSatisfying(c -> {
            assertThat(c.title()).isEqualTo("React");
            assertThat(c.trainer()).isEqualTo("Priya");
        });
        server.verify();
    }

    @Test
    void returnsEmptyWhenCourseServiceSays404() {
        server.expect(requestTo("http://course-service/api/courses/404"))
                .andRespond(withStatus(HttpStatus.NOT_FOUND));

        assertThat(client.findById(404L)).isEmpty();
    }

    @Test
    void serverErrorBecomesServiceUnavailable() {
        server.expect(requestTo("http://course-service/api/courses/1")).andRespond(withServerError());

        assertThatThrownBy(() -> client.findById(1L)).isInstanceOf(ServiceUnavailableException.class);
    }

    @Test
    void batchLookupSendsAllIdsInOneCall() {
        server.expect(requestTo("http://course-service/api/courses/batch?ids=1,2"))
                .andRespond(withSuccess("""
                        [{"id":1,"title":"A"},{"id":2,"title":"B"}]
                        """, MediaType.APPLICATION_JSON));

        List<CourseSummary> courses = client.findByIds(List.of(1L, 2L));

        assertThat(courses).extracting(CourseSummary::title).containsExactly("A", "B");
        server.verify();
    }
}
