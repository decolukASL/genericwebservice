package genericwebservice.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class GenericResponse {

    @JsonProperty("FUNC_RESULT")
    private String funcResult;

    @JsonProperty("FUNC_DATA")
    private Object funcData;

    public GenericResponse() {
    }

    public GenericResponse(String funcResult, Object funcData) {
        this.funcResult = funcResult;
        this.funcData = funcData;
    }

    public String getFuncResult() {
        return funcResult;
    }

    public void setFuncResult(String funcResult) {
        this.funcResult = funcResult;
    }

    public Object getFuncData() {
        return funcData;
    }

    public void setFuncData(Object funcData) {
        this.funcData = funcData;
    }
}
