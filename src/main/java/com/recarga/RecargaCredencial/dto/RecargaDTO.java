package com.recarga.RecargaCredencial.dto;

import java.util.Date;

public class RecargaDTO {

    private Integer idRecarga;
    private String matricula;
    private Date fechaRecarga;
    private Double montoRecargado;
    private CredencialDTO credencial;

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

    public CredencialDTO getCredencial() {
        return credencial;
    }

    public void setCredencial(CredencialDTO credencial) {
        this.credencial = credencial;
    }
}
