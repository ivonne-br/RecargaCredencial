package com.recarga.RecargaCredencial.repository;

import com.recarga.RecargaCredencial.entity.Transaccion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransaccionRepository extends JpaRepository<Transaccion, Integer> {
    List<Transaccion> findAllByMatricula(String matricula);
}
