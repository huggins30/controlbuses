-- Schema para base de datos de control de buses en Supabase

-- PostgreSQL



-- Crear enum para roles de usuario

CREATE TYPE rol_usuario AS ENUM ('admin', 'controlador', 'presidente');



-- Tabla de Usuarios

CREATE TABLE usuarios (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    email VARCHAR(255) UNIQUE NOT NULL,

    password VARCHAR(255) NOT NULL,

    nombre VARCHAR(255) NOT NULL,

    rol rol_usuario NOT NULL,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()

);



-- Tabla de Choferes

CREATE TABLE Choferes (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    nombre VARCHAR(255) NOT NULL,

    cedula VARCHAR(20) UNIQUE NOT NULL,

    telefono VARCHAR(20),

    fecha_vencimiento_licencia DATE NOT NULL,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()

);



-- Tabla de Buses

CREATE TABLE buses (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    placa VARCHAR(20) UNIQUE NOT NULL,

    numero_unidad VARCHAR(50) UNIQUE NOT NULL,

    modelo VARCHAR(100),

    capacidad_sentados INTEGER NOT NULL DEFAULT 0,

    capacidad_parados INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()

);



-- Tabla de Sectores QR

CREATE TABLE Sectores_QR (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    nombre_punto VARCHAR(255) NOT NULL,

    codigo_qr VARCHAR(255) UNIQUE NOT NULL,

    latitud DECIMAL(10, 8),

    longitud DECIMAL(11, 8),

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()

);



-- Tabla de Rutas

CREATE TABLE rutas (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    nombre VARCHAR(255) NOT NULL,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()

);



-- Tabla de relación entre Rutas y Sectores (con tiempos estimados)

CREATE TABLE Rutas_Sectores (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    id_ruta UUID NOT NULL REFERENCES Rutas(id) ON DELETE CASCADE,

    id_sector_origen UUID NOT NULL REFERENCES Sectores_QR(id) ON DELETE CASCADE,

    id_sector_destino UUID NOT NULL REFERENCES Sectores_QR(id) ON DELETE CASCADE,

    tiempo_estimado_minutos INTEGER NOT NULL,

    orden INTEGER NOT NULL, -- Para mantener el orden de los sectores en la ruta

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    UNIQUE(id_ruta, id_sector_origen, id_sector_destino),

    CHECK (id_sector_origen != id_sector_destino)

);



-- Tabla de Registros de Escaneo

CREATE TABLE registros_escaneo (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    id_bus UUID NOT NULL REFERENCES Buses(id) ON DELETE CASCADE,

    id_chofer UUID NOT NULL REFERENCES Choferes(id) ON DELETE CASCADE,

    id_sector UUID NOT NULL REFERENCES Sectores_QR(id) ON DELETE CASCADE,

    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    latitud DECIMAL(10, 8),

    longitud DECIMAL(11, 8),

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()

);



-- Índices para mejorar el rendimiento de consultas

CREATE INDEX idx_usuarios_email ON Usuarios(email);

CREATE INDEX idx_choferes_cedula ON choferes(cedula);

CREATE INDEX idx_buses_placa ON Buses(placa);

CREATE INDEX idx_sectores_qr_codigo ON sectores_qr(codigo_qr);

CREATE INDEX idx_registros_escaneo_timestamp ON Registros_Escaneo(timestamp);

CREATE INDEX idx_registros_escaneo_bus ON registros_escaneo(id_bus);

CREATE INDEX idx_registros_escaneo_chofer ON registros_escaneo(id_chofer);

CREATE INDEX idx_registros_escaneo_sector ON registros_escaneo(id_sector);

CREATE INDEX idx_rutas_sectores_ruta ON rutas_sectores(id_ruta);



-- Función para actualizar updated_at automáticamente

CREATE OR REPLACE FUNCTION update_updated_at_column()

RETURNS TRIGGER AS $$

BEGIN

    NEW.updated_at = NOW();

    RETURN NEW;

END;

$$ language 'plpgsql';



-- Triggers para actualizar updated_at

CREATE TRIGGER update_usuarios_updated_at BEFORE UPDATE ON Usuarios

    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();



CREATE TRIGGER update_choferes_updated_at BEFORE UPDATE ON choferes

    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();



CREATE TRIGGER update_buses_updated_at BEFORE UPDATE ON buses

    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();



CREATE TRIGGER update_sectores_qr_updated_at BEFORE UPDATE ON sectores_qr

    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();



CREATE TRIGGER update_rutas_updated_at BEFORE UPDATE ON rutas

    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();



-- Tabla de Asignaciones

CREATE TABLE Asignaciones (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    id_bus UUID NOT NULL REFERENCES Buses(id) ON DELETE CASCADE,

    id_chofer UUID NOT NULL REFERENCES Choferes(id) ON DELETE CASCADE,

    id_ruta UUID NOT NULL REFERENCES Rutas(id) ON DELETE CASCADE,

    fecha DATE NOT NULL DEFAULT CURRENT_DATE,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    UNIQUE(id_bus, id_chofer, fecha)

);



CREATE TRIGGER update_asignaciones_updated_at BEFORE UPDATE ON asignaciones

    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RPC function to get latest bus locations
CREATE OR REPLACE FUNCTION get_latest_bus_locations()
RETURNS TABLE (
    bus_id UUID,
    numero_unidad VARCHAR,
    chofer_nombre VARCHAR,
    ruta_nombre VARCHAR,
    latitud DECIMAL,
    longitud DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        re.id_bus,
        b.numero_unidad,
        ch.nombre AS chofer_nombre,
        r.nombre AS ruta_nombre,
        re.latitud,
        re.longitud
    FROM
        registros_escaneo re
    JOIN LATERAL (
        SELECT
            re2.id,
            re2.id_bus,
            re2.id_chofer,
            re2.timestamp,
            re2.id_sector
        FROM
            registros_escaneo re2
        WHERE
            re2.id_bus = re.id_bus
        ORDER BY
            re2.timestamp DESC
        LIMIT 1
    ) AS latest_re ON latest_re.id = re.id
    JOIN buses b ON re.id_bus = b.id
    LEFT JOIN asignaciones a ON re.id_bus = a.id_bus AND re.id_chofer = a.id_chofer AND a.fecha = CURRENT_DATE
    LEFT JOIN choferes ch ON a.id_chofer = ch.id
    LEFT JOIN rutas r ON a.id_ruta = r.id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;