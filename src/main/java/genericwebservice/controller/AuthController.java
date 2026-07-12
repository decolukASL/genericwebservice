package genericwebservice.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import genericwebservice.authentication.JwtTokenProvider;
import genericwebservice.dto.LoginRequest;
import genericwebservice.dto.LoginResponse;
import genericwebservice.service.AuthService;
import genericwebservice.service.GenericProcedureService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final JwtTokenProvider jwtTokenProvider;
    private final AuthService authService;
    private final GenericProcedureService genericProcedureService;
    private final ObjectMapper objectMapper;

    public AuthController(JwtTokenProvider jwtTokenProvider,
                          AuthService authService,
                          GenericProcedureService genericProcedureService,
                          ObjectMapper objectMapper) {
        this.jwtTokenProvider = jwtTokenProvider;
        this.authService = authService;
        this.genericProcedureService = genericProcedureService;
        this.objectMapper = objectMapper;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest loginRequest) {
        try {
            String data = objectMapper.writeValueAsString(loginRequest);
            String paraIn = genericProcedureService.getParsePara("", "", "EN", "LOGIN", "CHECK_LOGIN", data);
            String responseData = genericProcedureService.callSPNonCredExecute(paraIn);
            JsonNode responseJson = objectMapper.readTree(responseData);
            String funcResult = responseJson.path("FUNC_RESULT").asText("");

            if ("SUCCESS".equalsIgnoreCase(funcResult)) {
                String token = jwtTokenProvider.generateToken(loginRequest.getUsername());
                return ResponseEntity.status(HttpStatus.OK).body(new LoginResponse(token));
            }
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        } catch (Exception ex) {
            if (authService.isDemoCredential(loginRequest.getUsername(), loginRequest.getPassword())) {
                String token = jwtTokenProvider.generateToken(loginRequest.getUsername());
                return ResponseEntity.status(HttpStatus.OK).body(new LoginResponse(token));
            }
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
    }
}
