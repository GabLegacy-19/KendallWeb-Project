package com.kendall.crop.kendallweb.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;

@Entity
@Table(name = "movimientos_inventario")
public class MovimientoInventario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "inventario_id", nullable = false)
    private Inventario inventario;

    @ManyToOne
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo", nullable = false, length = 20)
    private MovimientoTipo tipo;

    @Column(name = "cantidad", nullable = false)
    private Integer cantidad;

    @Column(name = "motivo", length = 180)
    private String motivo;

    @Column(name = "referencia", length = 80)
    private String referencia;

    @Column(name = "creado_en", nullable = false)
    private OffsetDateTime creadoEn;

    public Long getId() {
        return id;
    }

    public Inventario getInventario() {
        return inventario;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public MovimientoTipo getTipo() {
        return tipo;
    }

    public Integer getCantidad() {
        return cantidad;
    }

    public String getMotivo() {
        return motivo;
    }

    public String getReferencia() {
        return referencia;
    }

    public OffsetDateTime getCreadoEn() {
        return creadoEn;
    }

    public void setInventario(Inventario inventario) {
        this.inventario = inventario;
    }

    public void setUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public void setTipo(MovimientoTipo tipo) {
        this.tipo = tipo;
    }

    public void setCantidad(Integer cantidad) {
        this.cantidad = cantidad;
    }

    public void setMotivo(String motivo) {
        this.motivo = motivo;
    }

    public void setReferencia(String referencia) {
        this.referencia = referencia;
    }

    @PrePersist
    void prePersist() {
        creadoEn = OffsetDateTime.now();
    }
}
