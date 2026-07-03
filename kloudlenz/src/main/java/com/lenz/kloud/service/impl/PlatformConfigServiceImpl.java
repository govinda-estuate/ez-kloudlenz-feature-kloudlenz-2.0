package com.lenz.kloud.service.impl;

import com.lenz.kloud.entity.PlatformConfig;
import com.lenz.kloud.repository.PlatformConfigRepository;
import com.lenz.kloud.service.PlatformConfigService;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class PlatformConfigServiceImpl implements PlatformConfigService {

    private static final String DEFAULT_PLATFORM = "maxio";

    private final PlatformConfigRepository platformConfigRepository;

    public PlatformConfigServiceImpl(PlatformConfigRepository platformConfigRepository) {
        this.platformConfigRepository = platformConfigRepository;
    }

    @Override
    public String getDefaultPlatform() {
        return platformConfigRepository.findTopByOrderByIdDesc()
                .map(config -> config.getDefaultPlatform().toLowerCase())
                .orElse(DEFAULT_PLATFORM);
    }

    @Override
    public PlatformConfig setDefaultPlatform(String platform, Long adminId) {
        // Check if config already exists
        Optional<PlatformConfig> existingConfig = platformConfigRepository.findTopByOrderByIdDesc();

        PlatformConfig config;
        if (existingConfig.isPresent()) {
            config = existingConfig.get();
            config.setDefaultPlatform(platform.toLowerCase());
        } else {
            config = new PlatformConfig();
            config.setAdminId(adminId);
            config.setDefaultPlatform(platform.toLowerCase());
        }

        return platformConfigRepository.save(config);
    }

    @Override
    public Optional<PlatformConfig> getPlatformConfig() {
        return platformConfigRepository.findTopByOrderByIdDesc();
    }
}
