package genericwebservice;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ApiSecurityTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void healthEndpointShouldBePublic() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk());
    }

    @Test
    void genericExecuteShouldRequireAuthentication() throws Exception {
        String request = """
                {
                  \"FUNC_TYPE\": \"TEST\",
                  \"FUNC_EXEC\": \"PING\",
                  \"FUNC_DATA\": {\"k\":\"v\"}
                }
                """;

        mockMvc.perform(post("/api/generic/execute")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void genericExecuteShouldPassWithJwt() throws Exception {
        String loginRequest = """
                {
                  \"username\": \"admin\",
                  \"password\": \"password\"
                }
                """;

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(loginRequest))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode loginResponse = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = loginResponse.get("token").asText();

        String request = """
                {
                  \"FUNC_USER_ID\": \"admin\",
                  \"FUNC_TOKEN\": \"dummy\",
                  \"FUNC_LANG\": \"EN\",
                  \"FUNC_TYPE\": \"TEST\",
                  \"FUNC_EXEC\": \"PING\",
                  \"FUNC_DATA\": {\"k\":\"v\"}
                }
                """;

        mockMvc.perform(post("/api/generic/execute")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isOk());
    }
}
