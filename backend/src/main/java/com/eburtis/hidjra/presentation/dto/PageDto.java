package com.eburtis.hidjra.presentation.dto;

import org.springframework.data.domain.Page;

import java.util.List;
import java.util.function.Function;

public record PageDto<T>(List<T> elements, long total, int page, int pages) {

    public static <E, T> PageDto<T> de(Page<E> page, Function<E, T> conversion) {
        return new PageDto<>(page.getContent().stream().map(conversion).toList(),
                page.getTotalElements(), page.getNumber(), page.getTotalPages());
    }
}
