import sqlite3 from 'sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';
import { Cotizacion, Admin, Estadisticas } from './types/index';

const DB_PATH = path.join(process.cwd(), 'cotizaciones.db');

// Crear conexión a la base de datos
export function getDatabase(): sqlite3.Database {
    return new sqlite3.Database(DB_PATH, (err) => {
        if (err) {
            console.error('Error al conectar con la base de datos:', err.message);
        } else {
            console.log('Conectado a la base de datos SQLite');
        }
    });
}

// Inicializar la base de datos
export function initDatabase(): sqlite3.Database {
    const db = getDatabase();
    
    // Crear tabla de administradores
    db.serialize(() => {
        db.run(`CREATE TABLE IF NOT EXISTS administradores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                console.error('Error al crear tabla administradores:', err.message);
            }
        });
        
        // Crear tabla de cotizaciones
        db.run(`CREATE TABLE IF NOT EXISTS cotizaciones (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre_cliente TEXT NOT NULL,
            fecha_evento TEXT NOT NULL,
            numero_personas INTEGER NOT NULL,
            tipo_salon TEXT NOT NULL,
            items TEXT NOT NULL,
            total REAL NOT NULL,
            estado TEXT DEFAULT 'aceptada',
            fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
            fecha_aceptacion DATETIME DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                console.error('Error al crear tabla cotizaciones:', err.message);
            } else {
                // Verificar si existe un administrador, si no, crear uno por defecto
                db.get('SELECT COUNT(*) as count FROM administradores', (err, row: any) => {
                    if (err) {
                        console.error('Error al verificar administradores:', err.message);
                    } else if (row && row.count === 0) {
                        // Crear administrador por defecto
                        const defaultPassword = bcrypt.hashSync('admin123', 10);
                        db.run('INSERT INTO administradores (username, password) VALUES (?, ?)', 
                            ['admin', defaultPassword], 
                            (err) => {
                                if (err) {
                                    console.error('Error al crear administrador por defecto:', err.message);
                                } else {
                                    console.log('Administrador por defecto creado: usuario=admin, contraseña=admin123');
                                }
                            }
                        );
                    }
                });
            }
        });
    });
    
    return db;
}

// Funciones para administradores
export function verificarAdmin(
    username: string, 
    password: string, 
    callback: (err: Error | null, admin: Admin | false | null) => void
): void {
    const db = getDatabase();
    db.get('SELECT * FROM administradores WHERE username = ?', [username], (err, row: any) => {
        if (err) {
            callback(err, null);
        } else if (!row) {
            callback(null, false);
        } else {
            const isValid = bcrypt.compareSync(password, row.password);
            callback(null, isValid ? { id: row.id, username: row.username } : false);
        }
        db.close();
    });
}

// Funciones para cotizaciones
export function guardarCotizacion(
    cotizacion: Cotizacion, 
    callback: (err: Error | null, cotizacionGuardada: Cotizacion | null) => void
): void {
    const db = getDatabase();
    const itemsJson = JSON.stringify(cotizacion.items);
    
    db.run(`INSERT INTO cotizaciones 
        (nombre_cliente, fecha_evento, numero_personas, tipo_salon, items, total, estado, fecha_aceptacion)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            cotizacion.nombreCliente,
            cotizacion.fechaEvento,
            cotizacion.numeroPersonas,
            cotizacion.tipoSalon || 'N/A',
            itemsJson,
            cotizacion.total,
            'aceptada',
            new Date().toISOString()
        ],
        function(err) {
            if (err) {
                callback(err, null);
            } else {
                callback(null, { id: this.lastID, ...cotizacion });
            }
            db.close();
        }
    );
}

export function obtenerCotizaciones(
    callback: (err: Error | null, cotizaciones: Cotizacion[] | null) => void
): void {
    const db = getDatabase();
    db.all(`SELECT * FROM cotizaciones 
            ORDER BY fecha_aceptacion DESC`, 
        [], 
        (err, rows: any[]) => {
            if (err) {
                callback(err, null);
            } else {
                const cotizaciones: Cotizacion[] = rows.map(row => ({
                    id: row.id,
                    nombreCliente: row.nombre_cliente,
                    fechaEvento: row.fecha_evento,
                    numeroPersonas: row.numero_personas,
                    tipoSalon: row.tipo_salon,
                    items: JSON.parse(row.items),
                    total: row.total,
                    estado: row.estado,
                    fechaCreacion: row.fecha_creacion,
                    fechaAceptacion: row.fecha_aceptacion
                }));
                callback(null, cotizaciones);
            }
            db.close();
        }
    );
}

export function obtenerEstadisticas(
    callback: (err: Error | null, stats: Estadisticas | null) => void
): void {
    const db = getDatabase();
    db.get(`SELECT 
            COUNT(*) as total,
            SUM(total) as totalIngresos,
            SUM(numero_personas) as totalPersonas,
            AVG(total) as promedioPorEvento
        FROM cotizaciones`, 
        [], 
        (err, row: any) => {
            if (err) {
                callback(err, null);
            } else {
                callback(null, {
                    total: row?.total || 0,
                    totalIngresos: row?.totalIngresos || 0,
                    totalPersonas: row?.totalPersonas || 0,
                    promedioPorEvento: row?.promedioPorEvento || 0
                });
            }
            db.close();
        }
    );
}

