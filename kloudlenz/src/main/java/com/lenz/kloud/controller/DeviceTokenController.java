package com.lenz.kloud.controller;

import com.lenz.kloud.entity.DeviceToken;
import com.lenz.kloud.repository.DeviceTokenRepository;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/v1/user/device-token")
public class DeviceTokenController {

    private final DeviceTokenRepository deviceTokenRepository;

    public DeviceTokenController(DeviceTokenRepository deviceTokenRepository) {
        this.deviceTokenRepository = deviceTokenRepository;
    }

    @PostMapping
    public void registerToken(@RequestBody TokenRegistrationRequest request) {
        DeviceToken token = new DeviceToken(
                request.userId(),
                request.token(),
                request.deviceType(),
                LocalDateTime.now());
        deviceTokenRepository.save(token);
    }

    public record TokenRegistrationRequest(String userId, String token, String deviceType) {
    }
}
