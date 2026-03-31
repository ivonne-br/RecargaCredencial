package com.recarga.RecargaCredencial.service.impl;

import com.recarga.RecargaCredencial.dto.CredencialDTO;
import com.recarga.RecargaCredencial.dto.TransaccionDTO;
import com.recarga.RecargaCredencial.entity.Credencial;
import com.recarga.RecargaCredencial.entity.Transaccion;
import com.recarga.RecargaCredencial.mapper.CredencialMapper;
import com.recarga.RecargaCredencial.mapper.TransaccionMapper;
import com.recarga.RecargaCredencial.repository.CredencialRepository;
import com.recarga.RecargaCredencial.repository.TransaccionRepository;
import com.recarga.RecargaCredencial.service.TransaccionService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class TransaccionServiceImpl implements TransaccionService {

    private final TransaccionRepository transaccionRepository;
    private final TransaccionMapper transaccionMapper;
    private final CredencialRepository credencialRepository;
    private final CredencialMapper credencialMapper;

    public TransaccionServiceImpl(TransaccionRepository transaccionRepository, TransaccionMapper transaccionMapper, CredencialRepository credencialRepository, CredencialMapper credencialMapper) {
        this.transaccionRepository = transaccionRepository;
        this.transaccionMapper = transaccionMapper;
        this.credencialRepository = credencialRepository;
        this.credencialMapper = credencialMapper;
    }

    @Override
    public List<TransaccionDTO> findAll() {
        return transaccionRepository.findAll()
                .stream()
                .map(this::toDTOWithCredencial)
                .collect(Collectors.toList());
    }

    @Override
    public List<TransaccionDTO> findAllByMatricula(String matricula) {
        return transaccionRepository.findAllByMatricula(matricula)
                .stream()
                .map(this::toDTOWithCredencial)
                .collect(Collectors.toList());
    }

    @Override
    public Optional<TransaccionDTO> findById(Integer idTransaccion) {
        return transaccionRepository.findById(idTransaccion)
                .map(this::toDTOWithCredencial);
    }

    @Override
    public TransaccionDTO save(TransaccionDTO dto) {
        String matricula = resolveMatricula(dto.getMatricula(), dto.getCredencial());
        if (dto.getTipoOperacion() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "tipoOperacion es obligatoria");
        }
        Double costo = dto.getCosto();
        if (costo == null || costo <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "costo debe ser mayor a 0");
        }

        Credencial credencial = getCredencialOrThrow(matricula);
        ensureSaldoDisponible(credencial, costo);
        credencial.setSaldo(credencial.getSaldo() - costo);
        credencialRepository.save(credencial);

        Transaccion transaccion = new Transaccion();
        transaccion.setMatricula(matricula);
        transaccion.setFecha(dto.getFecha() != null ? dto.getFecha() : new Date());
        transaccion.setTipoOperacion(dto.getTipoOperacion());
        transaccion.setCosto(costo);

        Transaccion saved = transaccionRepository.save(transaccion);
        return toDTOWithCredencial(saved);
    }

    @Override
    public void update(Integer idTransaccion, TransaccionDTO dto) {
        Transaccion transaccion = transaccionRepository.findById(idTransaccion)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transaccion no encontrada: " + idTransaccion));

        String matriculaNueva = resolveMatricula(dto.getMatricula(), dto.getCredencial());
        if (matriculaNueva == null) {
            matriculaNueva = transaccion.getMatricula();
        }

        Double costoNuevo = dto.getCosto() != null ? dto.getCosto() : transaccion.getCosto();
        if (costoNuevo == null || costoNuevo <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "costo debe ser mayor a 0");
        }

        Credencial credencialAnterior = getCredencialOrThrow(transaccion.getMatricula());
        Credencial credencialNueva = getCredencialOrThrow(matriculaNueva);

        credencialAnterior.setSaldo(credencialAnterior.getSaldo() + transaccion.getCosto());
        if (!credencialAnterior.getMatricula().equals(credencialNueva.getMatricula())) {
            ensureSaldoDisponible(credencialNueva, costoNuevo);
            credencialNueva.setSaldo(credencialNueva.getSaldo() - costoNuevo);
            credencialRepository.save(credencialAnterior);
            credencialRepository.save(credencialNueva);
        } else {
            ensureSaldoDisponible(credencialAnterior, costoNuevo);
            credencialAnterior.setSaldo(credencialAnterior.getSaldo() - costoNuevo);
            credencialRepository.save(credencialAnterior);
        }

        transaccion.setMatricula(matriculaNueva);
        transaccion.setCosto(costoNuevo);
        if (dto.getTipoOperacion() != null) {
            transaccion.setTipoOperacion(dto.getTipoOperacion());
        }
        if (dto.getFecha() != null) {
            transaccion.setFecha(dto.getFecha());
        }
        transaccionRepository.save(transaccion);
    }

    @Override
    public void deleteById(Integer idTransaccion) {
        Transaccion transaccion = transaccionRepository.findById(idTransaccion)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transaccion no encontrada: " + idTransaccion));

        Credencial credencial = getCredencialOrThrow(transaccion.getMatricula());
        credencial.setSaldo(credencial.getSaldo() + transaccion.getCosto());
        credencialRepository.save(credencial);
        transaccionRepository.deleteById(idTransaccion);
    }

    private TransaccionDTO toDTOWithCredencial(Transaccion transaccion) {
        TransaccionDTO dto = transaccionMapper.toTransaccionDTO(transaccion);
        credencialRepository.findById(transaccion.getMatricula())
                .map(credencialMapper::toCredencialDTO)
                .ifPresent(dto::setCredencial);
        return dto;
    }

    private Credencial getCredencialOrThrow(String matricula) {
        if (matricula == null || matricula.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "matricula es obligatoria");
        }
        return credencialRepository.findById(matricula)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Credencial no encontrada: " + matricula));
    }

    private void ensureSaldoDisponible(Credencial credencial, Double costo) {
        if (credencial.getSaldo() < costo) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Saldo insuficiente para realizar la transaccion");
        }
    }

    private String resolveMatricula(String matricula, CredencialDTO credencialDTO) {
        if (matricula != null && !matricula.isBlank()) {
            return matricula;
        }
        if (credencialDTO != null) {
            return credencialDTO.getMatricula();
        }
        return null;
    }
}
