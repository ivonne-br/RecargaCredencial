package com.recarga.RecargaCredencial.repository;

import com.recarga.RecargaCredencial.entity.Recarga;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RecargaRepository extends JpaRepository<Recarga, Integer> {
    List<Recarga> findAllByMatricula(String matricula);
}
