package com.lenz.kloud.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.io.Serializable;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_device_tokens")
@Data
@NoArgsConstructor
@AllArgsConstructor
@IdClass(DeviceToken.DeviceTokenId.class)
public class DeviceToken {

    @Id
    private String userId;

    @Id
    private String token;

    private String deviceType;
    private LocalDateTime latUpdatedAt;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DeviceTokenId implements Serializable {
        private String userId;
        private String token;
    }
}
