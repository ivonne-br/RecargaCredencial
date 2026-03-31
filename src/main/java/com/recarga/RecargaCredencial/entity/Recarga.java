package com.recarga.RecargaCredencial.entity;

import jakarta.persistence.*;

import java.util.Date;

@Entity
@Table(name = "recarga")
public class Recarga {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_recarga")
    private Integer idRecarga;

    @Column(name = "matricula", nullable = false, length = 20)
    private String matricula;

    @Temporal(TemporalType.TIMESTAMP)
    @Column(name = "fecha_recarga", nullable = false)
    private Date fechaRecarga;

    @Column(name = "monto_recargado", nullable = false)
    private Double montoRecargado;

    @Transient
    private Credencial credencial;

    public Integer getIdRecarga() {
        return idRecarga;
    }

    public void setIdRecarga(Integer idRecarga) {
        this.idRecarga = idRecarga;
    }

    public String getMatricula() {
        return matricula;
    }

    public void setMatricula(String matricula) {
        this.matricula = matricula;
    }

    public Date getFechaRecarga() {
        return fechaRecarga;
    }

    public void setFechaRecarga(Date fechaRecarga) {
        this.fechaRecarga = fechaRecarga;
    }

    public Double getMontoRecargado() {
        return montoRecargado;
    }

    public void setMontoRecargado(Double montoRecargado) {
        this.montoRecargado = montoRecargado;
    }

    public Credencial getCredencial() {
        return credencial;
    }

    public void setCredencial(Credencial credencial) {
        this.credencial = credencial;
    }
}
