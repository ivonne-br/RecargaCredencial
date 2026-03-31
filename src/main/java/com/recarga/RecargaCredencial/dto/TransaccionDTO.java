package com.recarga.RecargaCredencial.dto;

import com.recarga.RecargaCredencial.entity.TipoOperacion;

import java.util.Date;

public class TransaccionDTO {

    private Integer idTransaccion;
    private String matricula;
    private Date fecha;
    private TipoOperacion tipoOperacion;
    private Double costo;
    private CredencialDTO credencial;

    public Integer getIdTransaccion() {
        return idTransaccion;
    }

    public void setIdTransaccion(Integer idTransaccion) {
        this.idTransaccion = idTransaccion;
    }

    public String getMatricula() {
        return matricula;
    }

    public void setMatricula(String matricula) {
        this.matricula = matricula;
    }

    public Date getFecha() {
        return fecha;
    }

    public void setFecha(Date fecha) {
        this.fecha = fecha;
    }

    public TipoOperacion getTipoOperacion() {
        return tipoOperacion;
    }

    public void setTipoOperacion(TipoOperacion tipoOperacion) {
        this.tipoOperacion = tipoOperacion;
    }

    public Double getCosto() {
        return costo;
    }

    public void setCosto(Double costo) {
        this.costo = costo;
    }

    public CredencialDTO getCredencial() {
        return credencial;
    }

    public void setCredencial(CredencialDTO credencial) {
        this.credencial = credencial;
    }
}
