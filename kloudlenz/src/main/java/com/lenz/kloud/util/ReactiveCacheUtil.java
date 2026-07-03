package com.lenz.kloud.util;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.redis.core.ReactiveRedisTemplate;
import org.springframework.data.redis.core.ScanOptions;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.util.function.Supplier;

/**
 * Utility class for reactive Redis cache operations.
 * <p>
 * Supports both string and object caching with methods for
 * get, set, delete, expire, TTL, and pattern-based operations.
 * Logging is provided for cache hits, misses, and operations.
 * </p>
 */
@Component
public class ReactiveCacheUtil {

    private static final Logger log = LoggerFactory.getLogger(ReactiveCacheUtil.class);

    private final ReactiveRedisTemplate<String, String> stringRedisTemplate;
    private final ReactiveRedisTemplate<String, Object> objectRedisTemplate;

    public ReactiveCacheUtil(ReactiveRedisTemplate<String, String> stringRedisTemplate,
                             @Qualifier("reactiveRedisTemplate") ReactiveRedisTemplate<String, Object> objectRedisTemplate) {
        this.stringRedisTemplate = stringRedisTemplate;
        this.objectRedisTemplate = objectRedisTemplate;
    }

    /**
     * Retrieves a string from the cache or computes it using the provided supplier if not present.
     *
     * @param key           the cache key
     * @param valueSupplier supplier to compute the value if missing
     * @param expiry        the duration after which the cached value expires
     * @return a {@link Mono} emitting the cached or computed string value
     */
    public Mono<String> getOrCompute(String key, Supplier<Mono<String>> valueSupplier, Duration expiry) {
        return stringRedisTemplate.opsForValue().get(key)
                .doOnNext(cachedValue -> log.debug("Cache HIT for key: {}", key))
                .switchIfEmpty(
                        valueSupplier.get()
                                .flatMap(oauthToken ->
                                        stringRedisTemplate.opsForValue()
                                                .set(key, oauthToken, expiry)
                                                .doOnSuccess(result -> log.debug("Cache SET for key: {}, expiry: {}", key, expiry))
                                                .thenReturn(oauthToken)
                                )
                                .doOnNext(oauthToken -> log.debug("Cache MISS for key: {}", key))
                );
    }

    /**
     * Sets a string value in the cache.
     *
     * @param key    the cache key
     * @param value  the string value to store
     * @param expiry the duration after which the cached value expires
     * @return a {@link Mono} emitting true if the operation was successful
     */
    public Mono<Boolean> setString(String key, String value, Duration expiry) {
        return stringRedisTemplate.opsForValue()
                .set(key, value, expiry)
                .doOnSuccess(result -> log.debug("Cached string for key: {}, expiry: {}", key, expiry));
    }

    /**
     * Retrieves a string value from the cache.
     *
     * @param key the cache key
     * @return a {@link Mono} emitting the cached string value
     */
    public Mono<String> getString(String key) {
        return stringRedisTemplate.opsForValue().get(key)
                .doOnNext(value -> log.debug("Retrieved string for key: {}", key));
    }

    // ===== OBJECT OPERATIONS =====

    /**
     * Retrieves an object from the cache or computes it using the provided supplier if not present.
     *
     * @param key           the cache key
     * @param valueSupplier supplier to compute the value if missing
     * @param type          the class type to cast the cached object to
     * @param expiry        the duration after which the cached value expires
     * @param <T>           the type of the cached object
     * @return a {@link Mono} emitting the cached or computed object
     */
    public <T> Mono<T> getOrComputeObject(String key, Supplier<Mono<T>> valueSupplier,
                                          Class<T> type, Duration expiry) {
        return objectRedisTemplate.opsForValue().get(key)
                .cast(type)
                .doOnNext(cachedValue -> log.debug("Cache HIT for object key: {}", key))
                .switchIfEmpty(
                        valueSupplier.get()
                                .flatMap(value ->
                                        objectRedisTemplate.opsForValue()
                                                .set(key, value, expiry)
                                                .doOnSuccess(result -> log.debug("Cache SET for object key: {}, expiry: {}", key, expiry))
                                                .thenReturn(value)
                                )
                                .doOnNext(value -> log.debug("Cache MISS for object key: {}, computed and cached", key))
                );
    }

    /**
     * Sets an object in the cache.
     *
     * @param key    the cache key
     * @param value  the object to store
     * @param expiry the duration after which the cached value expires
     * @param <T>    the type of the object
     * @return a {@link Mono} emitting true if the operation was successful
     */
    public <T> Mono<Boolean> setObject(String key, T value, Duration expiry) {
        return objectRedisTemplate.opsForValue()
                .set(key, value, expiry)
                .doOnSuccess(result -> log.debug("Cached object for key: {}, expiry: {}", key, expiry));
    }

    /**
     * Retrieves an object from the cache.
     *
     * @param key  the cache key
     * @param type the class type to cast the cached object to
     * @param <T>  the type of the cached object
     * @return a {@link Mono} emitting the cached object
     */
    public <T> Mono<T> getObject(String key, Class<T> type) {
        return objectRedisTemplate.opsForValue().get(key)
                .cast(type)
                .doOnNext(value -> log.debug("Retrieved object for key: {}", key));
    }

    // ===== COMMON OPERATIONS =====

    /**
     * Checks if a key exists in the cache.
     *
     * @param key the cache key
     * @return a {@link Mono} emitting true if the key exists
     */
    public Mono<Boolean> exists(String key) {
        return stringRedisTemplate.hasKey(key);
    }

    /**
     * Deletes a key from the cache.
     *
     * @param key the cache key
     * @return a {@link Mono} emitting true if the key was deleted
     */
    public Mono<Boolean> delete(String key) {
        return stringRedisTemplate.delete(key)
                .map(count -> count > 0)
                .doOnNext(deleted -> {
                    if (Boolean.TRUE.equals(deleted)) {
                        log.debug("Deleted key: {}", key);
                    } else {
                        log.debug("Key not found for deletion: {}", key);
                    }
                });
    }

    /**
     * Sets the expiry for an existing key in the cache.
     *
     * @param key    the cache key
     * @param expiry the duration after which the key should expire
     * @return a {@link Mono} emitting true if expiry was set successfully
     */
    public Mono<Boolean> expire(String key, Duration expiry) {
        return stringRedisTemplate.expire(key, expiry)
                .doOnNext(result -> log.debug("Set expiry for key: {}, duration: {}, success: {}", key, expiry, result));
    }

    /**
     * Retrieves the TTL (time-to-live) of a key in the cache.
     *
     * @param key the cache key
     * @return a {@link Mono} emitting the remaining duration before the key expires
     */
    public Mono<Duration> getTTL(String key) {
        return stringRedisTemplate.getExpire(key)
                .doOnNext(ttl -> log.debug("TTL for key: {} is: {}", key, ttl));
    }

    /**
     * Deletes multiple keys from the cache.
     *
     * @param keys the keys to delete
     * @return a {@link Mono} emitting the number of keys deleted
     */
    public Mono<Long> deleteKeys(String... keys) {
        return stringRedisTemplate.delete(keys)
                .doOnNext(count -> log.debug("Deleted {} keys", count));
    }

    /**
     * Deletes keys matching a specific pattern from the cache.
     *
     * @param pattern the pattern to match keys
     * @return a {@link Mono} emitting the number of keys deleted
     */
    public Mono<Long> deleteByPattern(String pattern) {
        return stringRedisTemplate.scan(ScanOptions.scanOptions().match(pattern).build())
                .collectList()
                .flatMap(keyList -> {
                    if (keyList.isEmpty()) {
                        return Mono.just(0L);
                    }
                    return stringRedisTemplate.delete(keyList.toArray(new String[0]));
                })
                .doOnNext(count -> log.debug("Deleted {} keys matching pattern: {}", count, pattern));
    }
}