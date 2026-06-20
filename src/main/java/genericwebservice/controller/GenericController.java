package genericwebservice.controller;

import genericwebservice.dto.GenericRequest;
import genericwebservice.dto.GenericResponse;
import genericwebservice.service.GenericProcedureService;
import jakarta.validation.Valid;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.core.JsonProcessingException;

@RestController
@RequestMapping("/api/dal")
public class GenericController {

    private final GenericProcedureService genericProcedureService;

    public GenericController(GenericProcedureService genericProcedureService) {
        this.genericProcedureService = genericProcedureService;
    }

    @PostMapping("/retrieve")
    public ResponseEntity<Object> retrieve(@RequestBody Map<String, Object> requestBody) throws JsonProcessingException {
        String paraIn = "";
        // Extract values dynamically from the request body
        String funcUserId = requestBody.getOrDefault("FUNC_USER_ID", "").toString();
        String funcToken = requestBody.getOrDefault("FUNC_TOKEN", "").toString();
        String funcLang = requestBody.getOrDefault("FUNC_LANG", "").toString();
        String funcType = requestBody.getOrDefault("FUNC_TYPE", "").toString();
        String funcExec = requestBody.getOrDefault("FUNC_EXEC", "").toString();
        String funcData = requestBody.getOrDefault("FUNC_DATA", "").toString();
        // Prepare parameters for the service method
        paraIn = genericProcedureService.getParsePara(funcUserId, funcToken, funcLang, funcType, funcExec, funcData);
        // Execute the stored procedure or logic
        String responseData = genericProcedureService.callSPExecute(paraIn);
        // Return the response
        return ResponseEntity.ok(responseData);
    }

    @PostMapping("/retrieve_non_cred")
    public ResponseEntity<Object> retrieve_non_cred(@RequestBody Map<String, Object> requestBody) throws JsonProcessingException {
        String paraIn = "";
        // Extract values dynamically from the request body
        String funcUserId = "";
        String funcToken = "";
        String funcLang = requestBody.getOrDefault("FUNC_LANG", "").toString();
        String funcType = requestBody.getOrDefault("FUNC_TYPE", "").toString();
        String funcExec = requestBody.getOrDefault("FUNC_EXEC", "").toString();
        String funcData = requestBody.getOrDefault("FUNC_DATA", "").toString();
        // Prepare parameters for the service method
        paraIn = genericProcedureService.getParsePara(funcUserId, funcToken, funcLang, funcType, funcExec, funcData);
        // Execute the stored procedure or logic
        String responseData = genericProcedureService.callSPNonCredExecute(paraIn);
        // Return the response
        return ResponseEntity.ok(responseData);
    }


}
