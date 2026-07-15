CREATE TABLE chat_mensajes (
    id BIGSERIAL PRIMARY KEY,
    pedido_id BIGINT NOT NULL,
    emisor_id BIGINT NOT NULL,
    receptor_id BIGINT,
    texto VARCHAR(2000) NOT NULL,
    creado_en TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_chat_mensajes_pedido FOREIGN KEY (pedido_id) REFERENCES pedidos (id),
    CONSTRAINT fk_chat_mensajes_emisor FOREIGN KEY (emisor_id) REFERENCES usuarios (id),
    CONSTRAINT fk_chat_mensajes_receptor FOREIGN KEY (receptor_id) REFERENCES usuarios (id)
);
CREATE INDEX ix_chat_mensajes_pedido_id ON chat_mensajes (pedido_id);
CREATE INDEX ix_chat_mensajes_creado_en ON chat_mensajes (creado_en);
