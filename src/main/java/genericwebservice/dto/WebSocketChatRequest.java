package genericwebservice.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record WebSocketChatRequest(
        String name,
        @JsonProperty("TYPE") String type,
        @JsonProperty("MESSAGE") String message
) {
}