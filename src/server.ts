import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import { 
    initDatabase, 
    verificarAdmin, 
    guardarCotizacion, 
    obtenerCotizaciones, 
    obtenerEstadisticas 
} from './database';
import { SessionData, Cotizacion, LoginRequest } from './types/index';

// Obtener el directorio del proyecto (raíz)
const __dirname = path.resolve();
const projectRoot = path.join(__dirname, '..');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(projectRoot));
app.use('/public', express.static(path.join(projectRoot, 'public')));

// Inicializar base de datos
initDatabase();

// Extender Request para incluir session
declare global {
    namespace Express {
        interface Request {
            session?: SessionData;
        }
    }
}

// Middleware para verificar token de sesión
const sessions = new Map<string, SessionData>();

// API: Login de administrador
app.post('/api/login', (req: Request<{}, {}, LoginRequest>, res: Response): void => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        res.status(400).json({ error: 'Usuario y contraseña son requeridos' });
        return;
    }
    
    verificarAdmin(username, password, (err, admin) => {
        if (err) {
            res.status(500).json({ error: 'Error al verificar credenciales' });
            return;
        }
        
        if (!admin) {
            res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
            return;
        }
        
        // Crear token de sesión simple
        const sessionToken = Math.random().toString(36).substring(2, 15) + 
                           Math.random().toString(36).substring(2, 15);
        sessions.set(sessionToken, {
            adminId: admin.id,
            username: admin.username,
            loginTime: new Date()
        });
        
        res.json({ 
            success: true, 
            token: sessionToken,
            admin: { id: admin.id, username: admin.username }
        });
    });
});

// Middleware para verificar sesión
function verificarSesion(req: Request, res: Response, next: NextFunction): void {
    const token = req.headers.authorization?.replace('Bearer ', '') || 
                  (req.body as { token?: string }).token;
    
    if (!token || !sessions.has(token)) {
        res.status(401).json({ error: 'No autorizado. Por favor, inicie sesión.' });
        return;
    }
    
    req.session = sessions.get(token);
    next();
}

// API: Cerrar sesión
app.post('/api/logout', verificarSesion, (req: Request, res: Response): void => {
    const token = req.headers.authorization?.replace('Bearer ', '') || 
                  (req.body as { token?: string }).token;
    if (token) {
        sessions.delete(token);
    }
    res.json({ success: true, message: 'Sesión cerrada exitosamente' });
});

// API: Guardar cotización aceptada
app.post('/api/cotizaciones', (req: Request<{}, {}, Cotizacion>, res: Response): void => {
    const cotizacion = req.body;
    
    // Validar datos requeridos
    if (!cotizacion.nombreCliente || !cotizacion.fechaEvento || !cotizacion.items || !cotizacion.total) {
        res.status(400).json({ error: 'Datos de cotización incompletos' });
        return;
    }
    
    guardarCotizacion(cotizacion, (err, cotizacionGuardada) => {
        if (err) {
            console.error('Error al guardar cotización:', err);
            res.status(500).json({ error: 'Error al guardar la cotización' });
            return;
        }
        
        res.json({ 
            success: true, 
            message: 'Cotización guardada exitosamente',
            cotizacion: cotizacionGuardada
        });
    });
});

// API: Obtener todas las cotizaciones (requiere autenticación)
app.get('/api/cotizaciones', verificarSesion, (req: Request, res: Response): void => {
    obtenerCotizaciones((err, cotizaciones) => {
        if (err) {
            console.error('Error al obtener cotizaciones:', err);
            res.status(500).json({ error: 'Error al obtener las cotizaciones' });
            return;
        }
        
        res.json({ success: true, cotizaciones });
    });
});

// API: Obtener estadísticas (requiere autenticación)
app.get('/api/estadisticas', verificarSesion, (req: Request, res: Response): void => {
    obtenerEstadisticas((err, stats) => {
        if (err) {
            console.error('Error al obtener estadísticas:', err);
            res.status(500).json({ error: 'Error al obtener las estadísticas' });
            return;
        }
        
        res.json({ success: true, estadisticas: stats });
    });
});

// Ruta explícita para la raíz
app.get('/', (req: Request, res: Response) => {
    const indexPath = path.join(projectRoot, 'index.html');
    res.sendFile(indexPath, (err) => {
        if (err) {
            console.error('Error al servir index.html:', err);
            console.error('Ruta intentada:', indexPath);
            res.status(500).send('Error al cargar la aplicación');
        }
    });
});

// Ruta para servir la SPA (todas las demás rutas del frontend van a index.html)
// Esta debe ir al final, después de todas las rutas de API
// Express.static ya maneja los archivos estáticos, así que esta ruta solo maneja rutas de la SPA
app.get('*', (req: Request, res: Response, next: NextFunction) => {
    // Si es una ruta de API, no hacer nada (ya fue manejada arriba)
    if (req.path.startsWith('/api')) {
        res.status(404).json({ error: 'Ruta de API no encontrada' });
        return;
    }
    
    // Si es un archivo estático, dejar que express.static lo maneje (next() lo pasa al siguiente middleware)
    if (req.path.match(/\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$/)) {
        next();
        return;
    }
    
    // Para todas las demás rutas, servir index.html (SPA)
    const indexPath = path.join(projectRoot, 'index.html');
    res.sendFile(indexPath, (err) => {
        if (err) {
            console.error('Error al servir index.html:', err);
            console.error('Ruta intentada:', indexPath);
            res.status(500).send('Error al cargar la aplicación');
        }
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    console.log(`📊 Base de datos inicializada`);
});

