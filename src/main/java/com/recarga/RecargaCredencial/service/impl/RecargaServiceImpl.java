package com.recarga.RecargaCredencial.service.impl;

import com.recarga.RecargaCredencial.dto.CredencialDTO;
import com.recarga.RecargaCredencial.dto.RecargaDTO;
import com.recarga.RecargaCredencial.entity.Credencial;
import com.recarga.RecargaCredencial.entity.Recarga;
import com.recarga.RecargaCredencial.mapper.CredencialMapper;
import com.recarga.RecargaCredencial.mapper.RecargaMapper;
import com.recarga.RecargaCredencial.repository.CredencialRepository;
import com.recarga.RecargaCredencial.repository.RecargaRepository;
import com.recarga.RecargaCredencial.service.RecargaService;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class RecargaServiceImpl implements RecargaService {

    private final RecargaRepository recargaRepository;
    private final RecargaMapper recargaMapper;
    private final CredencialRepository credencialRepository;
    private final CredencialMapper credencialMapper;

    public RecargaServiceImpl(RecargaRepository recargaRepository, RecargaMapper recargaMapper, CredencialRepository credencialRepository, CredencialMapper credencialMapper) {
        this.recargaRepository = recargaRepository;
        this.recargaMapper = recargaMapper;
        this.credencialRepository = credencialRepository;
        this.credencialMapper = credencialMapper;
    }

    @Override
    public List<RecargaDTO> findAll() {
        return recargaRepository.findAll()
                .stream()
                .map(this::toDTOWithCredencial)
                .collect(Collectors.toList());
    }

    @Override
    public List<RecargaDTO> findAllByMatricula(String matricula) {
        return recargaRepository.findAllByMatricula(matricula)
                .stream()
                .map(this::toDTOWithCredencial)
                .collect(Collectors.toList());
    }

    @Override
    public Optional<RecargaDTO> findById(Integer idRecarga) {
        return recargaRepository.findById(idRecarga)
                .map(this::toDTOWithCredencial);
    }

    @Override
    public RecargaDTO save(RecargaDTO dto) {
        String matricula = resolveMatricula(dto.getMatricula(), dto.getCredencial());
        Double monto = dto.getMontoRecargado();
        if (monto == null || monto <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "montoRecargado debe ser mayor a 0");
        }

        Credencial credencial = getCredencialOrThrow(matricula);
        credencial.setSaldo(credencial.getSaldo() + monto);
        credencialRepository.save(credencial);

        Recarga recarga = new Recarga();
        recarga.setMatricula(matricula);
        recarga.setFechaRecarga(dto.getFechaRecarga() != null ? dto.getFechaRecarga() : new Date());
        recarga.setMontoRecargado(monto);

        Recarga saved = recargaRepository.save(recarga);
        return toDTOWithCredencial(saved);
    }

    @Override
    public void update(Integer idRecarga, RecargaDTO dto) {
        Recarga recarga = recargaRepository.findById(idRecarga)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Recarga no encontrada: " + idRecarga));

        String matriculaNueva = resolveMatricula(dto.getMatricula(), dto.getCredencial());
        if (matriculaNueva == null) {
            matriculaNueva = recarga.getMatricula();
        }

        Double montoNuevo = dto.getMontoRecargado() != null ? dto.getMontoRecargado() : recarga.getMontoRecargado();
        if (montoNuevo == null || montoNuevo <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "montoRecargado debe ser mayor a 0");
        }

        Credencial credencialAnterior = getCredencialOrThrow(recarga.getMatricula());
        Credencial credencialNueva = getCredencialOrThrow(matriculaNueva);

        credencialAnterior.setSaldo(credencialAnterior.getSaldo() - recarga.getMontoRecargado());
        credencialNueva.setSaldo(credencialNueva.getSaldo() + montoNuevo);

        credencialRepository.save(credencialAnterior);
        if (!credencialAnterior.getMatricula().equals(credencialNueva.getMatricula())) {
            credencialRepository.save(credencialNueva);
        } else {
            credencialRepository.save(credencialNueva);
        }

        recarga.setMatricula(matriculaNueva);
        recarga.setMontoRecargado(montoNuevo);
        if (dto.getFechaRecarga() != null) {
            recarga.setFechaRecarga(dto.getFechaRecarga());
        }
        recargaRepository.save(recarga);
    }

    @Override
    public void deleteById(Integer idRecarga) {
        Recarga recarga = recargaRepository.findById(idRecarga)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Recarga no encontrada: " + idRecarga));

        Credencial credencial = getCredencialOrThrow(recarga.getMatricula());
        credencial.setSaldo(credencial.getSaldo() - recarga.getMontoRecargado());
        credencialRepository.save(credencial);
        recargaRepository.deleteById(idRecarga);
    }

    private RecargaDTO toDTOWithCredencial(Recarga recarga) {
        RecargaDTO dto = recargaMapper.toRecargaDTO(recarga);
        credencialRepository.findById(recarga.getMatricula())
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
