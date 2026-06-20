package genericwebservice.controller;

import genericwebservice.authentication.JwtTokenProvider;
import genericwebservice.dto.LoginRequest;
import genericwebservice.dto.LoginResponse;
import genericwebservice.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import genericwebservice.service.GenericProcedureService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthService authService;

    @Autowired
    private GenericProcedureService genericProcedureService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public AuthController(AuthenticationManager authenticationManager,
                          JwtTokenProvider jwtTokenProvider,
                          AuthService authService) {
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest loginRequest) {
        try {
            String paraIn = "";
            String data = objectMapper.writeValueAsString(loginRequest);
            String funcLang = "EN";

            paraIn = genericProcedureService.getParsePara("", "", funcLang, "LOGIN", "authentication", data);
            String ResponseData = genericProcedureService.callSPNonCredExecute(paraIn);

            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword())
            );

            if (!authService.isSupported(authentication)) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
            }

            String token = jwtTokenProvider.generateToken(authService.resolveSubject(authentication));
            return ResponseEntity.ok(new LoginResponse(token));

        }catch (Exception ex) {
            return ResponseEntity.ok(null);
        }

    }
}
