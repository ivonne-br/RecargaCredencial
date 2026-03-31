package com.recarga.RecargaCredencial.service;

import com.recarga.RecargaCredencial.dto.RecargaDTO;

import java.util.List;
import java.util.Optional;

public interface RecargaService {
    List<RecargaDTO> findAll();
    List<RecargaDTO> findAllByMatricula(String matricula);
    Optional<RecargaDTO> findById(Integer idRecarga);
    RecargaDTO save(RecargaDTO dto);
    void update(Integer idRecarga, RecargaDTO dto);
    void deleteById(Integer idRecarga);
}
