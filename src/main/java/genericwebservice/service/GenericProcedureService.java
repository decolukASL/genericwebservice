package genericwebservice.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import genericwebservice.dto.GenericRequest;
import genericwebservice.dto.GenericResponse;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.io.Reader;
import java.io.StringReader;
import java.sql.CallableStatement;
import java.sql.Clob;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.HashMap;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;

@Service
public class GenericProcedureService {
    
    @Autowired
    private JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public GenericProcedureService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    public String callSPExecute(String paraIn) {
        String paraOut = null;

        try (Connection connection = jdbcTemplate.getDataSource().getConnection()) {
            CallableStatement callableStatement = connection.prepareCall("{CALL dbo.SP_SYS(?, ?)}");
            // Set the input parameter\
            Reader jsonReader = new StringReader(paraIn);
            callableStatement.setCharacterStream(1,jsonReader, paraIn.length());
            // Register the output parameter
            callableStatement.registerOutParameter(2, java.sql.Types.CLOB);
            // Execute the procedure
            callableStatement.execute();
            // Retrieve the output parameter
            //paraOut = callableStatement.getString(2);

            Clob jsonClob = callableStatement.getClob(2);
            paraOut = jsonClob.getSubString(1, (int) jsonClob.length());

        } catch (SQLException e) {
            e.printStackTrace();
            throw new RuntimeException("Error calling stored procedure: " + e.getMessage());
        }
        return paraOut;
    }

    public String callSPNonCredExecute(String paraIn) {
        String paraOut = null;

        try (Connection connection = jdbcTemplate.getDataSource().getConnection()) {
            CallableStatement callableStatement = connection.prepareCall("{CALL dbo.SP_SYS_NON_CRED(?, ?)}");
            // Set the input parameter\
            Reader jsonReader = new StringReader(paraIn);
            callableStatement.setCharacterStream(1,jsonReader, paraIn.length());
            // Register the output parameter
            callableStatement.registerOutParameter(2, java.sql.Types.CLOB);
            // Execute the procedure
            callableStatement.execute();
            // Retrieve the output parameter
            //paraOut = callableStatement.getString(2);

            Clob jsonClob = callableStatement.getClob(2);
            paraOut = jsonClob.getSubString(1, (int) jsonClob.length());

        } catch (SQLException e) {
            e.printStackTrace();
            throw new RuntimeException("Error calling stored procedure: " + e.getMessage());
        }
        return paraOut;
    }

    public String getParsePara(String FUNC_USER_ID,String FUNC_TOKEN,String FUNC_LANG,String FUNC_TYPE,String FUNC_EXEC,String FUNC_DATA)
    {
        try{
            ObjectMapper objectMapper = new ObjectMapper();
            String jsonString = "";
            Map<String, Object> data = new HashMap<>();
            data.put("FUNC_TYPE", FUNC_TYPE);
            data.put("FUNC_EXEC", FUNC_EXEC);
            data.put("FUNC_LANG", FUNC_LANG);
            if (!FUNC_DATA.isEmpty()) {
                if (isValidJson(FUNC_DATA)) {
                    Map<String, Object> funcDataMap = objectMapper.readValue(FUNC_DATA, Map.class);
                    data.put("FUNC_DATA", funcDataMap); // Embed the parsed JSON directly
                }else {
                    data.put("FUNC_DATA", FUNC_DATA);
                }
            }
            if (!FUNC_USER_ID.isEmpty())
            {
                data.put("FUNC_USER_ID", FUNC_USER_ID);    
            }
            if (!FUNC_TOKEN.isEmpty())
            {
                data.put("FUNC_TOKEN", FUNC_TOKEN);    
            }
            jsonString = objectMapper.writeValueAsString(data);
            return jsonString;
        }catch (Exception e){
            return "";
        }
    }
    public boolean isValidJson(String input) {
    ObjectMapper objectMapper = new ObjectMapper();
        try {
            objectMapper.readTree(input); // Parse the string
            return true; // Valid JSON
        } catch (Exception e) {
            return false; // Invalid JSON
        }
    }

}
