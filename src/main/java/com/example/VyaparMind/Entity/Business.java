package com.example.VyaparMind.Entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "businesses")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Business extends BaseEntity {

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Column(name = "type", nullable = false, length = 50)
    private String type;

    @Column(name = "email", length = 255)
    private String email;

    @Column(name = "phone", length = 30)
    private String phone;

    @Column(name = "address", length = 500)
    private String address;

    @Column(name = "state", length = 100)
    private String state;

    @Column(name = "country", nullable = false, length = 10)
    private String country;

    @Column(name = "currency", nullable = false, length = 10)
    private String currency;

    @Column(name = "gstin", length = 20)
    private String gstin;

    @Column(name = "fy_start_month", nullable = false)
    private Integer fyStartMonth;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 30)
    private BusinessStatus status;

    @Version
    @Column(name = "version", nullable = false)
    private Long version;
}
