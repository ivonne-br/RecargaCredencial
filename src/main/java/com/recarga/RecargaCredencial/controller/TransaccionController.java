package com.recarga.RecargaCredencial.controller;

import com.recarga.RecargaCredencial.dto.TransaccionDTO;
import com.recarga.RecargaCredencial.service.TransaccionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
public class TransaccionController {

    private final TransaccionService transaccionService;

    public TransaccionController(TransaccionService transaccionService) {
        this.transaccionService = transaccionService;
    }

    @GetMapping("/transaccion")
    public List<TransaccionDTO> findAll() {
        return transaccionService.findAll();
    }

    @GetMapping("/transaccion/credencial/{matricula}")
    public List<TransaccionDTO> findAllByMatricula(@PathVariable String matricula) {
        return transaccionService.findAllByMatricula(matricula);
    }

    @GetMapping("/transaccion/{id}")
    public TransaccionDTO findById(@PathVariable("id") Integer idTransaccion) {
        return transaccionService.findById(idTransaccion)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Transaccion no encontrada: " + idTransaccion
                ));
    }

    @PostMapping("/transaccion")
    public TransaccionDTO create(@RequestBody TransaccionDTO dto) {
        return transaccionService.save(dto);
    }

    @PutMapping("/transaccion/{id}")
    public ResponseEntity<String> update(@PathVariable("id") Integer idTransaccion, @RequestBody TransaccionDTO dto) {
        transaccionService.update(idTransaccion, dto);
        return ResponseEntity.ok("Transaccion actualizada correctamente: " + idTransaccion);
    }

    @DeleteMapping("/transaccion/{id}")
    public ResponseEntity<String> deleteById(@PathVariable("id") Integer idTransaccion) {
        transaccionService.deleteById(idTransaccion);
        return ResponseEntity.ok("Transaccion eliminada correctamente: " + idTransaccion);
    }
}
