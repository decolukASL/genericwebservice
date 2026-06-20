package genericwebservice.validator;

import java.util.ArrayList;
import java.util.List;

public class ValidationErrorResponse {

    private final List<FieldErrorItem> errors = new ArrayList<>();

    public void add(String field, String message) {
        this.errors.add(new FieldErrorItem(field, message));
    }

    public List<FieldErrorItem> getErrors() {
        return errors;
    }

    public static class FieldErrorItem {
        private final String field;
        private final String message;

        public FieldErrorItem(String field, String message) {
            this.field = field;
            this.message = message;
        }

        public String getField() {
            return field;
        }

        public String getMessage() {
            return message;
        }
    }
}
