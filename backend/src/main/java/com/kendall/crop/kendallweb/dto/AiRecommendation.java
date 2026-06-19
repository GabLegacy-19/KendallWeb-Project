package com.kendall.crop.kendallweb.dto;

public class AiRecommendation {
    private String nombre;
    private String marca;
    private String descripcion;
    private String precio;
    private String razon;
    private String asesoramiento;

    public AiRecommendation() {
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getMarca() {
        return marca;
    }

    public void setMarca(String marca) {
        this.marca = marca;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public void setDescripcion(String descripcion) {
        this.descripcion = descripcion;
    }

    public String getPrecio() {
        return precio;
    }

    public void setPrecio(String precio) {
        this.precio = precio;
    }

    public String getRazon() {
        return razon;
    }

    public void setRazon(String razon) {
        this.razon = razon;
    }

    public String getAsesoramiento() {
        return asesoramiento;
    }

    public void setAsesoramiento(String asesoramiento) {
        this.asesoramiento = asesoramiento;
    }
}
