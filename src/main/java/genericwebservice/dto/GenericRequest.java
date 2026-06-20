package genericwebservice.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;

public class GenericRequest {

    @JsonProperty("FUNC_USER_ID")
    private String funcUserId;

    @JsonProperty("FUNC_TOKEN")
    private String funcToken;

    @JsonProperty("FUNC_LANG")
    private String funcLang;

    @NotBlank
    @JsonProperty("FUNC_TYPE")
    private String funcType;

    @NotBlank
    @JsonProperty("FUNC_EXEC")
    private String funcExec;

    @JsonProperty("FUNC_DATA")
    private Object funcData;

    public String getFuncUserId() {
        return funcUserId;
    }

    public void setFuncUserId(String funcUserId) {
        this.funcUserId = funcUserId;
    }

    public String getFuncToken() {
        return funcToken;
    }

    public void setFuncToken(String funcToken) {
        this.funcToken = funcToken;
    }

    public String getFuncLang() {
        return funcLang;
    }

    public void setFuncLang(String funcLang) {
        this.funcLang = funcLang;
    }

    public String getFuncType() {
        return funcType;
    }

    public void setFuncType(String funcType) {
        this.funcType = funcType;
    }

    public String getFuncExec() {
        return funcExec;
    }

    public void setFuncExec(String funcExec) {
        this.funcExec = funcExec;
    }

    public Object getFuncData() {
        return funcData;
    }

    public void setFuncData(Object funcData) {
        this.funcData = funcData;
    }
}
