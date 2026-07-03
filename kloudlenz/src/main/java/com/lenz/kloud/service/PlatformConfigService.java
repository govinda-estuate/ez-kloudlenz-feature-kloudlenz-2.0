package com.lenz.kloud.service;

import com.lenz.kloud.entity.PlatformConfig;

import java.util.List;
import java.util.Optional;

public interface PlatformConfigService {

    /**
     * Get the global default platform
     */
    String getDefaultPlatform();

    /**
     * Set the global default platform
     */
    PlatformConfig setDefaultPlatform(String platform, Long adminId);

    /**
     * Get the current platform configuration
     */
    Optional<PlatformConfig> getPlatformConfig();
}
