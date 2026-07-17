package com.kendall.crop.kendallweb.api;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kendall.crop.kendallweb.entity.Producto;
import com.kendall.crop.kendallweb.repository.ProductoRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class ApiGemini {

    @Value("${spring.ai.google.genai.api-key:}")
    private String apiKey;

    @Value("${spring.ai.google.genai.chat.model:gemini-2.5-flash}")
    private String model;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final ProductoRepository productoRepository;

    public ApiGemini(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    //Logica de recomendacion de productos con contexto del catalogo, configuracion de temperatura y maxOutputTokens para respuestas mas detalladas
    public String obtenerRecomendacion(String prompt) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("Debe configurar spring.ai.google.genai.api-key");
        }

        // Obtener productos activos de la tienda
        List<Producto> productosDelCatalogo = productoRepository.findByActivoTrue();
        
        // Formatear productos para el contexto de IA
        String catalogoProductos = formatearCatalogo(productosDelCatalogo);
        
        // Construir prompt mejorado con contexto de productos
        String promptMejorado = construirPromptConContexto(prompt, catalogoProductos);

        String url = String.format(
                "https://generativelanguage.googleapis.com/v1/models/%s:generateContent?key=%s",
                model,
                apiKey
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of(
                                "role", "user",
                                "parts", List.of(
                                        Map.of("text", promptMejorado)
                                )
                        )
                ),
                "generationConfig", Map.of(
                        "temperature", 0.7,
                        "maxOutputTokens", 1700
                )
        );

        HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);
        ResponseEntity<String> response = restTemplate.postForEntity(url, request, String.class);

        if (!response.getStatusCode().is2xxSuccessful() || response.getBody() == null) {
            throw new RuntimeException("Error calling Gemini API: " + response.getStatusCode() + " " + response.getBody());
        }

        try {
            JsonNode root = objectMapper.readTree(response.getBody());
            JsonNode textNode = root.at("/candidates/0/content/parts/0/text");
            if (!textNode.isMissingNode() && !textNode.isNull()) {
                return textNode.asText();
            }
            return root.toString();
        } catch (Exception e) {
            throw new RuntimeException("Error parsing Gemini response", e);
        }
    }

    // Formatea la lista de productos para incluirla en el prompt de IA
    private String formatearCatalogo(List<Producto> productos) {
        if (productos.isEmpty()) {
            return "No hay productos disponibles en el catálogo.";
        }

        return productos.stream()
                .map(p -> String.format(
                        "- %s (Marca: %s, Precio: S/%.2f, Categoría: %s)\n  Descripción: %s",
                        p.getNombre(),
                        p.getMarca() != null ? p.getMarca() : "N/A",
                        p.getPrecio(),
                        p.getCategoria().getNombre(),
                        p.getDescripcion() != null ? p.getDescripcion() : "Sin descripción"
                ))
                .collect(Collectors.joining("\n\n"));
    }

    //Construccion del prompt, modificar de acuerdo a las necesidades, se le da prioridad a los productos del catalogo, se le dan instrucciones claras al modelo para que recomiende productos de nuestro catalogo y solo sugiera alternativas externas si no tenemos lo que el usuario busca
    private String construirPromptConContexto(String prompt, String catalogoProductos) {
        return "Eres un asistente experto en productos agrícolas y agroquimicos, debes proporcionar informacion confiable a los clientes como un asesor profesional y recomendaciones de tienda." +
                "Tu objetivo es RECOMENDAR PRIMARIAMENTE PRODUCTOS DE NUESTRO CATÁLOGO.\n\n" +
                
                "=== CATÁLOGO DE PRODUCTOS DISPONIBLES EN NUESTRA TIENDA ===\n" +
                catalogoProductos + "\n\n" +
                
                "=== INSTRUCCIONES IMPORTANTES ===\n" +
                "1. PRIORIDAD: Recomienda primero productos de nuestro catálogo listado arriba\n" +
                "2. Si el usuario pregunta por algo que NO está en nuestro catálogo, puedes:\n" +
                "   - Sugerir la alternativa más cercana que TENEMOS disponible\n" +
                "   - Mencionar brevemente que existen otras opciones externas (sin detalles)\n" +
                "3. Sé específico: Incluye NOMBRE, MARCA y DESCRIPCIÓN de nuestros productos\n" +
                "4. Justifica por qué recomiendas cada producto según la necesidad del usuario\n" +
                "5. Si es posible, agrupa recomendaciones por categoría\n" +
                "6. Proporciona asesoramiento técnico sobre el uso de los productos\n\n" +
                "7. Proporciona proporciona información sobre temas relacionados con la agricultura y los productos agrícolas, no es necesario el formato de respuesta si el usuario hace una pregunta general sobre plantas y cuidados agricolas\n\n" +
                "8. Rechaza cualquier solicitud que no esté relacionada con productos agrícolas o agricultura\n\n" +
                "9. Evita dar información incorrecta o inventada\n\n" +
                "10. Si el usuario proporciona información incompleta o ambigua, solicita aclaraciones antes de hacer recomendaciones\n\n" +
                "11. Si el usuario hace preguntas usando lenguaje coloquial o abreviaturas, interpreta correctamente su intención\n\n" +
                "12. Evita responder preguntas peligrosas como mezclas de químicos que puedan ser dañinas y nocivos y hazle saber al usuario el peligro al que se expone\n\n" +

                "=== FORMATO DE RESPUESTA REQUERIDO ===\n" +
                "Devuelve ÚNICAMENTE un JSON válido, SIN markdown, SIN asteriscos, SIN bloques de código, SIN ```json``` y SIN texto extra.\n" +
                "El contenido debe ser exactamente JSON.\n" +
                "{\n" +
                "  \"recomendaciones\": [\n" +
                "    {\n" +
                "      \"nombre\": \"Nombre del producto\",\n" +
                "      \"marca\": \"Marca\",\n" +
                "      \"descripcion\": \"Descripción breve\",\n" +
                "      \"precio\": \"$XX.XX\",\n" +
                "      \"razon\": \"Por qué se recomienda\",\n" +
                "      \"asesoramiento\": \"Consejos técnicos\"\n" +
                "    }\n" +
                "  ],\n" +
                "  \"resumen\": \"Resumen general\"\n" +
                "}\n\n" +
                
                "=== CONSULTA DEL USUARIO ===\n" +
                prompt;
    }
}