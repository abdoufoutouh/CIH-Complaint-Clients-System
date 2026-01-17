package com.cih.reclamation_system;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication(scanBasePackages = "com.cih.reclamation_system.backend")
@EnableConfigurationProperties
@EnableAsync
public class ReclamationSystemApplication {

	public static void main(String[] args) {

		SpringApplication.run(ReclamationSystemApplication.class, args);
	}

}
