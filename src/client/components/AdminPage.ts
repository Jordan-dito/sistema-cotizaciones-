import { Cotizacion, Estadisticas } from '../types';
import { router } from '../utils/router';

const API_BASE_URL = 'http://localhost:3000/api';

export function renderAdminPage(): void {
    const app = document.getElementById('app');
    if (!app) return;

    // Remover clase de login si existe
    document.body.classList.remove('login-page');

    app.innerHTML = `
        <div class="container">
            <header>
                <div class="admin-header">
                    <div>
                        <h1>Panel de Administrador</h1>
                        <p class="subtitle">Gestión de Cotizaciones Aceptadas</p>
                    </div>
                    <div class="admin-actions">
                        <button class="btn-secondary" id="btnRefresh">Actualizar</button>
                        <button class="btn-danger" id="btnLogout">Cerrar Sesión</button>
                    </div>
                </div>
            </header>

            <main>
                <div id="statsContainer" class="stats-container">
                    <div class="stat-card">
                        <h3>-</h3>
                        <p>Cargando...</p>
                    </div>
                </div>

                <div id="cotizacionesList" class="cotizaciones-list">
                    <div class="empty-state">
                        <p>Cargando cotizaciones...</p>
                    </div>
                </div>
            </main>
        </div>
    `;

    // Verificar sesión y cargar datos
    verificarSesion().then(estaLogueado => {
        if (estaLogueado) {
            actualizarLista();
        }
    });

    // Event listeners
    const btnRefresh = document.getElementById('btnRefresh');
    const btnLogout = document.getElementById('btnLogout');

    if (btnRefresh) {
        btnRefresh.addEventListener('click', actualizarLista);
    }

    if (btnLogout) {
        btnLogout.addEventListener('click', cerrarSesion);
    }
}

function getAuthToken(): string | null {
    return localStorage.getItem('adminToken');
}

async function verificarSesion(): Promise<boolean> {
    const token = getAuthToken();
    
    if (!token) {
        router.navigate('/login');
        return false;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/cotizaciones`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            localStorage.removeItem('adminToken');
            localStorage.removeItem('adminUsername');
            router.navigate('/login');
            return false;
        }
        
        return true;
    } catch (error) {
        console.error('Error al verificar sesión:', error);
        alert('Error de conexión con el servidor. Por favor, asegúrese de que el servidor esté corriendo.');
        return false;
    }
}

async function cerrarSesion(): Promise<void> {
    if (confirm('¿Está seguro de que desea cerrar sesión?')) {
        const token = getAuthToken();
        
        try {
            await fetch(`${API_BASE_URL}/logout`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ token })
            });
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        }
        
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUsername');
        router.navigate('/login');
    }
}

async function obtenerCotizacionesAceptadas(): Promise<Cotizacion[]> {
    const token = getAuthToken();
    
    if (!token) {
        throw new Error('No hay token de autenticación');
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/cotizaciones`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Error al obtener cotizaciones');
        }
        
        const data = await response.json();
        return data.cotizaciones || [];
    } catch (error) {
        console.error('Error:', error);
        throw error;
    }
}

async function obtenerEstadisticas(): Promise<Estadisticas> {
    const token = getAuthToken();
    
    if (!token) {
        throw new Error('No hay token de autenticación');
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/estadisticas`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Error al obtener estadísticas');
        }
        
        const data = await response.json();
        return data.estadisticas || {
            total: 0,
            totalIngresos: 0,
            totalPersonas: 0,
            promedioPorEvento: 0
        };
    } catch (error) {
        console.error('Error:', error);
        throw error;
    }
}

function mostrarEstadisticas(stats: Estadisticas): void {
    const statsContainer = document.getElementById('statsContainer');
    if (!statsContainer) return;
    
    statsContainer.innerHTML = `
        <div class="stat-card">
            <h3>${stats.total}</h3>
            <p>Cotizaciones Aceptadas</p>
        </div>
        <div class="stat-card">
            <h3>Q${stats.totalIngresos.toFixed(2)}</h3>
            <p>Total en Ingresos</p>
        </div>
        <div class="stat-card">
            <h3>${stats.totalPersonas}</h3>
            <p>Total de Personas</p>
        </div>
        <div class="stat-card">
            <h3>Q${stats.promedioPorEvento.toFixed(2)}</h3>
            <p>Promedio por Evento</p>
        </div>
    `;
}

function formatearFecha(fecha: string): string {
    const fechaObj = new Date(fecha);
    const opciones: Intl.DateTimeFormatOptions = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return fechaObj.toLocaleDateString('es-GT', opciones);
}

function mostrarCotizaciones(cotizaciones: Cotizacion[]): void {
    const cotizacionesList = document.getElementById('cotizacionesList');
    if (!cotizacionesList) return;
    
    if (cotizaciones.length === 0) {
        cotizacionesList.innerHTML = `
            <div class="empty-state">
                <h2>No hay cotizaciones aceptadas</h2>
                <p>Cuando un cliente acepte una cotización, aparecerá aquí.</p>
                <button class="btn-primary" id="btnNuevaCotizacion" style="margin-top: 20px;">
                    Crear Nueva Cotización
                </button>
            </div>
        `;
        
        const btnNuevaCotizacion = document.getElementById('btnNuevaCotizacion');
        if (btnNuevaCotizacion) {
            btnNuevaCotizacion.addEventListener('click', () => router.navigate('/'));
        }
        return;
    }
    
    let html = '';
    
    cotizaciones.forEach((cot, index) => {
        const fechaEvento = formatearFecha(cot.fechaEvento);
        const fechaAceptacion = formatearFecha(cot.fechaAceptacion || cot.fechaCreacion || new Date().toISOString());
        
        html += `
            <div class="cotizacion-card">
                <div class="cotizacion-card-header">
                    <h3>Cotización #${cot.id || (index + 1)}</h3>
                    <span class="fecha-badge">Aceptada: ${fechaAceptacion}</span>
                </div>
                
                <div class="cotizacion-meta">
                    <p><strong>Cliente:</strong> ${cot.nombreCliente}</p>
                    <p><strong>Fecha del Evento:</strong> ${fechaEvento}</p>
                    <p><strong>Número de Personas:</strong> ${cot.numeroPersonas}</p>
                </div>
                
                <div class="cotizacion-items">
                    <table>
                        <thead>
                            <tr>
                                <th>Concepto</th>
                                <th>Cantidad</th>
                                <th>Precio Unitario</th>
                                <th>Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
        `;
        
        cot.items.forEach(item => {
            html += `
                <tr>
                    <td>${item.concepto}</td>
                    <td>${item.cantidad}</td>
                    <td>Q${item.precioUnitario.toFixed(2)}</td>
                    <td>Q${item.subtotal.toFixed(2)}</td>
                </tr>
            `;
        });
        
        html += `
                        </tbody>
                    </table>
                </div>
                
                <div class="cotizacion-total">
                    Total: Q${cot.total.toFixed(2)}
                </div>
            </div>
        `;
    });
    
    cotizacionesList.innerHTML = html;
}

async function actualizarLista(): Promise<void> {
    const loadingMessage = document.getElementById('cotizacionesList');
    if (loadingMessage) {
        loadingMessage.innerHTML = '<div class="empty-state"><p>Cargando cotizaciones...</p></div>';
    }
    
    try {
        const [cotizaciones, stats] = await Promise.all([
            obtenerCotizacionesAceptadas(),
            obtenerEstadisticas()
        ]);
        
        mostrarEstadisticas(stats);
        mostrarCotizaciones(cotizaciones);
    } catch (error) {
        console.error('Error al actualizar lista:', error);
        const errorMessage = document.getElementById('cotizacionesList');
        if (errorMessage) {
            errorMessage.innerHTML = `
                <div class="empty-state">
                    <h2>Error al cargar datos</h2>
                    <p>No se pudieron cargar las cotizaciones. Por favor, asegúrese de que el servidor esté corriendo.</p>
                    <button class="btn-primary" id="btnRetry" style="margin-top: 20px;">
                        Reintentar
                    </button>
                </div>
            `;
            
            const btnRetry = document.getElementById('btnRetry');
            if (btnRetry) {
                btnRetry.addEventListener('click', actualizarLista);
            }
        }
    }
}

