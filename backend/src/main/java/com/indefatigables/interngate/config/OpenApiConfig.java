package com.indefatigables.interngate.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
    info = @Info(
        title = "Interngate API",
        version = "1.0",
        description = "API for Interngate internship management system"
    )
)
public class OpenApiConfig {
}