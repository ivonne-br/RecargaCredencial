package com.recarga.RecargaCredencial.service;

import com.recarga.RecargaCredencial.dto.TransaccionDTO;

import java.util.List;
import java.util.Optional;

public interface TransaccionService {
    List<TransaccionDTO> findAll();
    List<TransaccionDTO> findAllByMatricula(String matricula);
    Optional<TransaccionDTO> findById(Integer idTransaccion);
    TransaccionDTO save(TransaccionDTO dto);
    void update(Integer idTransaccion, TransaccionDTO dto);
    void deleteById(Integer idTransaccion);
}
