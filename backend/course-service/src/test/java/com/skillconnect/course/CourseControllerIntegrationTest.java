package com.skillconnect.course;

import com.jayway.jsonpath.JsonPath;
import com.skillconnect.common.security.AuthUser;
import com.skillconnect.common.security.JwtService;
import com.skillconnect.course.repository.CourseRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** API tests for the Course Service (real Spring context + in-memory H2 database). */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CourseControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private CourseRepository courseRepository;

    private String adminToken;
    private String studentToken;

    @BeforeEach
    void setUp() {
        courseRepository.deleteAll();
        adminToken = "Bearer " + jwtService.generateToken(new AuthUser(1L, "admin@test.com", "Admin", "ADMIN"));
        studentToken = "Bearer " + jwtService.generateToken(new AuthUser(2L, "stu@test.com", "Student", "STUDENT"));
    }

    @Test
    @DisplayName("Admin creates a course (201) and anyone can then retrieve it by id")
    void createAndRetrieveCourse() throws Exception {
        String response = mockMvc.perform(post("/api/courses")
                        .header("Authorization", adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(courseJson("Spring Boot Basics", "Programming", "1999.50")))
                .andExpect(status().isCreated())
                .andExpect(header().exists("Location"))
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.title").value("Spring Boot Basics"))
                .andExpect(jsonPath("$.level").value("BEGINNER"))
                .andReturn().getResponse().getContentAsString();
        Integer id = JsonPath.read(response, "$.id");

        mockMvc.perform(get("/api/courses/{id}", id))          // no token: browsing is public
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Spring Boot Basics"))
                .andExpect(jsonPath("$.trainer").value("Jane Trainer"))
                .andExpect(jsonPath("$.fee").value(1999.50));

        mockMvc.perform(get("/api/courses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));
    }

    @Test
    @DisplayName("Students cannot create courses (403) and anonymous users get 401")
    void onlyAdminsCanCreate() throws Exception {
        mockMvc.perform(post("/api/courses")
                        .header("Authorization", studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(courseJson("Hack Attempt", "Programming", "10")))
                .andExpect(status().isForbidden());

        mockMvc.perform(post("/api/courses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(courseJson("Hack Attempt", "Programming", "10")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Invalid course data returns 400 with field messages")
    void validationErrors() throws Exception {
        mockMvc.perform(post("/api/courses")
                        .header("Authorization", adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"","category":"","description":"too short","duration":"",
                                 "trainer":"","fee":-5,"level":"BEGINNER"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.title").exists())
                .andExpect(jsonPath("$.fieldErrors.description").value("Description must be 20 to 2000 characters"))
                .andExpect(jsonPath("$.fieldErrors.fee").value("Fee cannot be negative"));
    }

    @Test
    @DisplayName("Duplicate titles are rejected with 409")
    void duplicateTitle() throws Exception {
        createCourse("Docker Basics", "Cloud & DevOps", "500");
        mockMvc.perform(post("/api/courses")
                        .header("Authorization", adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(courseJson("docker basics", "Cloud & DevOps", "500")))
                .andExpect(status().isConflict());
    }

    @Test
    @DisplayName("Admin updates a course, then deletes it; afterwards it is 404")
    void updateAndDelete() throws Exception {
        Integer id = createCourse("Old Title", "Design", "100");

        mockMvc.perform(put("/api/courses/{id}", id)
                        .header("Authorization", adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(courseJson("New Title", "Design", "250")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("New Title"))
                .andExpect(jsonPath("$.fee").value(250));

        mockMvc.perform(delete("/api/courses/{id}", id).header("Authorization", adminToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/courses/{id}", id))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Course " + id + " not found"));
    }

    @Test
    @DisplayName("Search filters by keyword and by category (case-insensitive)")
    void searchCourses() throws Exception {
        createCourse("Java Fundamentals", "Programming", "100");
        createCourse("Advanced Java", "Programming", "200");
        createCourse("Figma for Beginners", "Design", "300");

        mockMvc.perform(get("/api/courses/search").param("keyword", "JAVA"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));

        mockMvc.perform(get("/api/courses").param("category", "design"))
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].title").value("Figma for Beginners"));

        mockMvc.perform(get("/api/courses/search").param("keyword", "java").param("category", "Design"))
                .andExpect(jsonPath("$", hasSize(0)));

        mockMvc.perform(get("/api/courses/categories"))
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0]").value("Design"));
    }

    @Test
    @DisplayName("Batch lookup returns only the courses that exist")
    void batchLookup() throws Exception {
        Integer a = createCourse("Course A", "Programming", "1");
        Integer b = createCourse("Course B", "Programming", "1");

        mockMvc.perform(get("/api/courses/batch").param("ids", a + "," + b + ",99999"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)));
    }

    private Integer createCourse(String title, String category, String fee) throws Exception {
        String response = mockMvc.perform(post("/api/courses")
                        .header("Authorization", adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(courseJson(title, category, fee)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(response, "$.id");
    }

    private static String courseJson(String title, String category, String fee) {
        return """
                {"title":"%s","category":"%s",
                 "description":"A practical, hands-on course with real projects.",
                 "duration":"6 weeks","trainer":"Jane Trainer","fee":%s,"level":"BEGINNER"}
                """.formatted(title, category, fee);
    }
}
