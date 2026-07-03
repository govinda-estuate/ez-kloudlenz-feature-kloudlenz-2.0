package com.lenz.kloud;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;


@SpringBootApplication
@EnableAsync
public class KloudApplication {

    public static void main(String[] args) {
        SpringApplication.run(KloudApplication.class, args);
    }

}
