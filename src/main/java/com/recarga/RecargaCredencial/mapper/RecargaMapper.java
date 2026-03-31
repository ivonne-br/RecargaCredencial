package com.recarga.RecargaCredencial.mapper;

import com.recarga.RecargaCredencial.dto.RecargaDTO;
import com.recarga.RecargaCredencial.entity.Recarga;
import org.mapstruct.InjectionStrategy;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(
        componentModel = "spring",
        injectionStrategy = InjectionStrategy.CONSTRUCTOR,
        uses = {RecargaMapper.class}
)
public interface RecargaMapper {

    @Mapping(source = "idRecarga", target = "idRecarga")
    RecargaDTO toRecargaDTO(Recarga recarga);

    Recarga toRecarga(RecargaDTO recargaDTO);
}
