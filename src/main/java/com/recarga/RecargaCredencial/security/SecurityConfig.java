package com.recarga.RecargaCredencial.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/login", "/error").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/seguridad/me", "/api/integracion/**", "/alumno", "/alumno/**", "/credencial", "/credencial/**", "/recarga", "/recarga/**", "/transaccion", "/transaccion/**").hasAnyRole("CONSULTA", "ADMIN")
                        .requestMatchers(HttpMethod.POST, "/alumno", "/credencial", "/recarga", "/transaccion").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/alumno/**", "/credencial/**", "/recarga/**", "/transaccion/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/alumno/**", "/credencial/**", "/recarga/**", "/transaccion/**").hasRole("ADMIN")
                        .requestMatchers("/index.html", "/alumno.html", "/credencial.html", "/recarga.html", "/transaccion.html", "/integracion.html", "/css/**", "/js/**", "/assets/**").authenticated()
                        .anyRequest().authenticated())
                .formLogin(Customizer.withDefaults())
                .httpBasic(Customizer.withDefaults())
                .logout(Customizer.withDefaults());

        return http.build();
    }

    @Bean
    public UserDetailsService userDetailsService(PasswordEncoder passwordEncoder) {
        return new InMemoryUserDetailsManager(
                User.withUsername("adminrecarga")
                        .password(passwordEncoder.encode("Admin123!"))
                        .roles("ADMIN")
                        .build(),
                User.withUsername("consulta")
                        .password(passwordEncoder.encode("Consulta123!"))
                        .roles("CONSULTA")
                        .build()
        );
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }
}
