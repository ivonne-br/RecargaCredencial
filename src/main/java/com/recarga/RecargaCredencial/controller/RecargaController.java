package com.recarga.RecargaCredencial.controller;

import com.recarga.RecargaCredencial.dto.RecargaDTO;
import com.recarga.RecargaCredencial.service.RecargaService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
public class RecargaController {

    private final RecargaService recargaService;

    public RecargaController(RecargaService recargaService) {
        this.recargaService = recargaService;
    }

    @GetMapping("/recarga")
    public List<RecargaDTO> findAll() {
        return recargaService.findAll();
    }

    @GetMapping("/recarga/credencial/{matricula}")
    public List<RecargaDTO> findAllByMatricula(@PathVariable String matricula) {
        return recargaService.findAllByMatricula(matricula);
    }

    @GetMapping("/recarga/{id}")
    public RecargaDTO findById(@PathVariable("id") Integer idRecarga) {
        return recargaService.findById(idRecarga)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Recarga no encontrada: " + idRecarga
                ));
    }

    @PostMapping("/recarga")
    public RecargaDTO create(@RequestBody RecargaDTO dto) {
        return recargaService.save(dto);
    }

    @PutMapping("/recarga/{id}")
    public ResponseEntity<String> update(@PathVariable("id") Integer idRecarga, @RequestBody RecargaDTO dto) {
        recargaService.update(idRecarga, dto);
        return ResponseEntity.ok("Recarga actualizada correctamente: " + idRecarga);
    }

    @DeleteMapping("/recarga/{id}")
    public ResponseEntity<String> deleteById(@PathVariable("id") Integer idRecarga) {
        recargaService.deleteById(idRecarga);
        return ResponseEntity.ok("Recarga eliminada correctamente: " + idRecarga);
    }
}
