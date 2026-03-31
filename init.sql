CREATE DATABASE IF NOT EXISTS recarga_credencial;
USE recarga_credencial;

-- Tabla: Alumno
CREATE TABLE IF NOT EXISTS alumno (
    matricula VARCHAR(20) PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo_institucional VARCHAR(100) UNIQUE NOT NULL,
    licenciatura VARCHAR(150) NOT NULL
);

-- Tabla: Credencial
CREATE TABLE IF NOT EXISTS credencial (
    matricula VARCHAR(20) PRIMARY KEY,
    fecha_expedicion DATE NOT NULL,
    fecha_vencimiento DATE NOT NULL,
    saldo DECIMAL(10,2) DEFAULT 0.00,
    CONSTRAINT fk_credencial_alumno
        FOREIGN KEY (matricula)
        REFERENCES Alumno(matricula)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- Tabla: Recarga
CREATE TABLE IF NOT EXISTS recarga (
    id_recarga INT AUTO_INCREMENT PRIMARY KEY,
    matricula VARCHAR(20) NOT NULL,
    fecha_recarga DATETIME DEFAULT CURRENT_TIMESTAMP,
    monto_recargado DECIMAL(10,2) NOT NULL,
    CONSTRAINT fk_recarga_credencial
        FOREIGN KEY (matricula)
        REFERENCES Credencial(matricula)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- Tabla: Transaccion
CREATE TABLE IF NOT EXISTS transaccion (
    id_transaccion INT AUTO_INCREMENT PRIMARY KEY,
    matricula VARCHAR(20) NOT NULL,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    tipo_operacion ENUM('COPIA','IMPRESION','CAFETERIA') NOT NULL,
    costo DECIMAL(10,2) NOT NULL,
    CONSTRAINT fk_transaccion_credencial
        FOREIGN KEY (matricula)
        REFERENCES Credencial(matricula)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

INSERT IGNORE INTO alumno (matricula, nombre, correo_institucional, licenciatura) VALUES
('A0001', 'Ana Torres', 'ana.torres@universidad.mx', 'Ingenieria en Sistemas'),
('A0002', 'Luis Perez', 'luis.perez@universidad.mx', 'Arquitectura'),
('A0003', 'Maria Lopez', 'maria.lopez@universidad.mx', 'Derecho'),
('A0004', 'Carlos Ruiz', 'carlos.ruiz@universidad.mx', 'Contaduria'),
('A0005', 'Sofia Hernandez', 'sofia.hernandez@universidad.mx', 'Medicina'),
('A0006', 'Jorge Castillo', 'jorge.castillo@universidad.mx', 'Ingenieria Industrial'),
('A0007', 'Valeria Gomez', 'valeria.gomez@universidad.mx', 'Psicologia'),
('A0008', 'Diego Sanchez', 'diego.sanchez@universidad.mx', 'Administracion'),
('A0009', 'Fernanda Diaz', 'fernanda.diaz@universidad.mx', 'Diseno Grafico'),
('A0010', 'Ricardo Morales', 'ricardo.morales@universidad.mx', 'Mercadotecnia');

INSERT IGNORE INTO credencial (matricula, fecha_expedicion, fecha_vencimiento, saldo) VALUES
('A0001', '2026-01-10', '2027-01-10', 150.00),
('A0002', '2026-01-11', '2027-01-11', 220.00),
('A0003', '2026-01-12', '2027-01-12', 180.00),
('A0004', '2026-01-13', '2027-01-13', 90.00),
('A0005', '2026-01-14', '2027-01-14', 300.00),
('A0006', '2026-01-15', '2027-01-15', 110.00),
('A0007', '2026-01-16', '2027-01-16', 250.00),
('A0008', '2026-01-17', '2027-01-17', 130.00),
('A0009', '2026-01-18', '2027-01-18', 175.00),
('A0010', '2026-01-19', '2027-01-19', 205.00);

INSERT IGNORE INTO recarga (id_recarga, matricula, fecha_recarga, monto_recargado) VALUES
(1, 'A0001', '2026-02-01 08:00:00', 50.00),
(2, 'A0002', '2026-02-02 09:15:00', 70.00),
(3, 'A0003', '2026-02-03 10:30:00', 60.00),
(4, 'A0004', '2026-02-04 11:45:00', 40.00),
(5, 'A0005', '2026-02-05 12:00:00', 100.00),
(6, 'A0006', '2026-02-06 13:20:00', 35.00),
(7, 'A0007', '2026-02-07 14:10:00', 80.00),
(8, 'A0008', '2026-02-08 15:40:00', 55.00),
(9, 'A0009', '2026-02-09 16:25:00', 65.00),
(10, 'A0010', '2026-02-10 17:50:00', 75.00);

INSERT IGNORE INTO transaccion (id_transaccion, matricula, fecha, tipo_operacion, costo) VALUES
(1, 'A0001', '2026-02-11 08:30:00', 'COPIA', 12.00),
(2, 'A0002', '2026-02-11 09:00:00', 'IMPRESION', 18.00),
(3, 'A0003', '2026-02-11 09:30:00', 'CAFETERIA', 35.00),
(4, 'A0004', '2026-02-11 10:00:00', 'COPIA', 10.00),
(5, 'A0005', '2026-02-11 10:30:00', 'IMPRESION', 22.00),
(6, 'A0006', '2026-02-11 11:00:00', 'CAFETERIA', 40.00),
(7, 'A0007', '2026-02-11 11:30:00', 'COPIA', 8.00),
(8, 'A0008', '2026-02-11 12:00:00', 'IMPRESION', 15.00),
(9, 'A0009', '2026-02-11 12:30:00', 'CAFETERIA', 28.00),
(10, 'A0010', '2026-02-11 13:00:00', 'COPIA', 14.00);
