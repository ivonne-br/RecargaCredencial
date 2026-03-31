package com.recarga.RecargaCredencial.mapper;

import com.recarga.RecargaCredencial.dto.TransaccionDTO;
import com.recarga.RecargaCredencial.entity.Transaccion;
import org.mapstruct.InjectionStrategy;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(
        componentModel = "spring",
        injectionStrategy = InjectionStrategy.CONSTRUCTOR,
        uses = {TransaccionMapper.class}
)
public interface TransaccionMapper {

    @Mapping(source = "idTransaccion", target = "idTransaccion")
    TransaccionDTO toTransaccionDTO(Transaccion transaccion);

    Transaccion toTransaccion(TransaccionDTO transaccionDTO);
}
