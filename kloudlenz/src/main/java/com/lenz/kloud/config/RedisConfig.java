package com.lenz.kloud.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.ReactiveRedisConnectionFactory;
import org.springframework.data.redis.connection.RedisStandaloneConfiguration;
import org.springframework.data.redis.connection.lettuce.LettuceConnectionFactory;
import org.springframework.data.redis.core.ReactiveRedisTemplate;
import org.springframework.data.redis.serializer.GenericJacksonJsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext;
import org.springframework.data.redis.serializer.RedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;
import tools.jackson.databind.ObjectMapper;

/**
 * Configuration class for setting up Redis caching in the application.
 *
 * <p>It provides beans for reactive Redis templates for both String and Object types,
 * and configures the Lettuce connection factory based on application properties.</p>
 *
 * <p>This class enables Spring caching and defines Redis connection details.</p>
 */
@Configuration
public class RedisConfig {

    @Value("${spring.redis.host:localhost}")
    private String redisHost;

    @Value("${spring.redis.port:6379}")
    private int redisPort;

    /**
     * Creates a LettuceConnectionFactory for Redis.
     *
     * <p>Supports both blocking and reactive operations using RedisStandaloneConfiguration.</p>
     *
     * @return LettuceConnectionFactory instance
     */
    @Bean
    public LettuceConnectionFactory redisConnectionFactory() {
        RedisStandaloneConfiguration config = new RedisStandaloneConfiguration();
        config.setHostName(redisHost);
        config.setPort(redisPort);
        return new LettuceConnectionFactory(config);
    }

    /**
     * Creates a ReactiveRedisTemplate for String key-value operations.
     *
     * @param connectionFactory the Redis connection factory
     * @return ReactiveRedisTemplate for String
     */
    @Bean
    public ReactiveRedisTemplate<String, String> reactiveStringRedisTemplate(
            ReactiveRedisConnectionFactory connectionFactory) {
        RedisSerializer<String> stringSerializer = new StringRedisSerializer();

        RedisSerializationContext<String, String> context =
                RedisSerializationContext.<String, String>newSerializationContext(stringSerializer)
                        .value(stringSerializer)
                        .build();

        return new ReactiveRedisTemplate<>(connectionFactory, context);
    }

    /**
     * Creates a ReactiveRedisTemplate for Object key-value operations using JSON serialization.
     *
     * @param factory the Redis connection factory
     * @param objectMapper      the Jackson ObjectMapper for JSON serialization
     * @return ReactiveRedisTemplate for Object
     */
    @Bean
    public ReactiveRedisTemplate<String, Object> reactiveRedisTemplate(
            ReactiveRedisConnectionFactory factory,
            ObjectMapper objectMapper) {

        // 1. Use the non-deprecated GenericJacksonJsonRedisSerializer
        // This handles multiple types by storing class info in the JSON (like the old one)
        var jsonSerializer = new GenericJacksonJsonRedisSerializer(objectMapper);

        // 2. Create the Serialization Context
        RedisSerializationContext<String, Object> context = RedisSerializationContext
                .<String, Object>newSerializationContext(RedisSerializer.string()) // Key: String
                .value(jsonSerializer)        // Value: JSON
                .hashKey(RedisSerializer.string())
                .hashValue(jsonSerializer)
                .build();

        return new ReactiveRedisTemplate<>(factory, context);
    }
}