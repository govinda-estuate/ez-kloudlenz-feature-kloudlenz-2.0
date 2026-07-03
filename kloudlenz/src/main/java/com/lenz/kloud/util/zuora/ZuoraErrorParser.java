package com.lenz.kloud.util.zuora;

/**
 * Utility class for parsing Zuora API error codes and returning human-readable messages.
 * <p>
 * This class provides a method to map Zuora status/error codes to descriptive strings
 * for easier interpretation and logging.
 * </p>
 */
public class ZuoraErrorParser {

    private ZuoraErrorParser() {
    }

    /**
     * Resolves a Zuora status/error code into a human-readable message.
     *
     * @param code the Zuora status/error code
     * @return a {@link String} describing the meaning of the code
     */
    public static String resolveStatus(int code) {
        return switch (code % 100) {
            case 10 -> "Permission or access denied";
            case 11 -> "Authentication failed";
            case 20 -> "Invalid format or value";
            case 21 -> "Unknown field in request";
            case 22 -> "Missing required field";
            case 23 -> "Missing required parameter";
            case 27 -> "Invalid query parameter";
            case 30 -> "Rule restriction";
            case 40 -> "Not found";
            case 45 -> "Unsupported request";
            case 50 -> "Locking contention";
            case 60 -> "Internal error";
            case 61 -> "Temporary error";
            case 70 -> "Request exceeded limit";
            case 90 -> "Malformed request";
            case 99 -> "Integration error";
            default -> "Unknown error";
        };
    }
}
