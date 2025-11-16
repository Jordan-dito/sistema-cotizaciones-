import { Cotizacion, CotizacionItem, Precios } from '../types';

// Precios base
const PRECIOS: Precios = {
    coworking: 200,
    salonGrandeMesas: 100,
    salonGrandeSillas: 100,
    salonAzul: 100,
    salonVerde: 100,
    mesa: 300,
    silla: 50,
    musica: 25,
    bocinaAmbiental: 100
};

let cotizacionActual: Cotizacion | null = null;

export function renderCotizacionPage(): void {
    const app = document.getElementById('app');
    if (!app) return;

    // Remover clase de login si existe
    document.body.classList.remove('login-page');

    app.innerHTML = `
        <div class="container">
            <header>
                <div class="header-content">
                    <div>
                        <h1>Sistema de Cotización</h1>
                        <p class="subtitle">Gestión de eventos y servicios</p>
                    </div>
                    <button class="btn-login" id="btnLogin">Iniciar Sesión</button>
                </div>
            </header>

            <main>
                <div class="form-section">
                    <h2>Datos del Evento</h2>
                    <form id="cotizacionForm">
                        <div class="form-group">
                            <label for="nombreCliente">Nombre del Cliente:</label>
                            <input type="text" id="nombreCliente" placeholder="Ej: María González" required>
                        </div>

                        <div class="form-group">
                            <label for="fechaEvento">Fecha del Evento:</label>
                            <input type="date" id="fechaEvento" required>
                        </div>

                        <div class="form-group">
                            <label for="numeroPersonas">Número de Personas:</label>
                            <input type="number" id="numeroPersonas" min="1" value="25" required>
                        </div>

                        <div class="form-group">
                            <label for="tipoSalon">Tipo de Salón:</label>
                            <select id="tipoSalon" required>
                                <option value="">Seleccione un tipo de salón</option>
                                <option value="coworking">Coworking (Q200 por persona)</option>
                                <option value="grande-mesas">Salón Grande con Mesas (Q100 por persona)</option>
                                <option value="grande-sillas">Salón Grande solo Sillas (Q100 por persona)</option>
                                <option value="azul">Salón Azul con Mesa (Q100 por persona)</option>
                                <option value="verde">Salón Verde con Mesa (Q100 por persona)</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label>
                                <input type="checkbox" id="incluirAlimentacion">
                                Incluir Alimentación
                            </label>
                        </div>

                        <div id="alimentacionOptions" style="display: none;">
                            <div class="form-group">
                                <label for="menu">Tipo de Menú:</label>
                                <select id="menu">
                                    <option value="pollo-naranja">Pollo a la Naranja, Verduras Salteadas, Arroz y Té de Jamaica Caliente</option>
                                    <option value="personalizado">Menú Personalizado</option>
                                </select>
                            </div>
                            <div id="precioMenuGroup" class="form-group" style="display: none;">
                                <label for="precioMenu">Precio por Persona (Q):</label>
                                <input type="number" id="precioMenu" min="0" step="0.01" placeholder="Ej: 50.00">
                            </div>
                        </div>

                        <div class="form-group">
                            <label>
                                <input type="checkbox" id="necesitaMesas">
                                Necesita Mesas Adicionales (Q300 c/u con mantel)
                            </label>
                            <input type="number" id="cantidadMesas" min="0" value="0" style="display: none; margin-top: 8px;" placeholder="Cantidad">
                        </div>

                        <div class="form-group">
                            <label>
                                <input type="checkbox" id="necesitaSillas">
                                Necesita Sillas Adicionales (Q50 c/u con moño)
                            </label>
                            <input type="number" id="cantidadSillas" min="0" value="0" style="display: none; margin-top: 8px;" placeholder="Cantidad">
                        </div>

                        <div class="form-group">
                            <label>
                                <input type="checkbox" id="necesitaMusica">
                                Música/Bocina (Q25)
                            </label>
                        </div>

                        <div class="form-group">
                            <label>
                                <input type="checkbox" id="bocinaAmbiental">
                                Bocina Ambiental para Salón Grande (Q100)
                            </label>
                        </div>

                        <button type="submit" class="btn-primary">Generar Cotización</button>
                    </form>
                </div>

                <div id="cotizacionSection" class="cotizacion-section" style="display: none;">
                    <h2>Cotización Generada</h2>
                    <div class="cotizacion-header">
                        <p><strong>Cliente:</strong> <span id="cotNombreCliente"></span></p>
                        <p><strong>Fecha del Evento:</strong> <span id="cotFechaEvento"></span></p>
                        <p><strong>Número de Personas:</strong> <span id="cotNumeroPersonas"></span></p>
                    </div>
                    <table class="cotizacion-table">
                        <thead>
                            <tr>
                                <th>Concepto</th>
                                <th>Cantidad</th>
                                <th>Precio Unitario</th>
                                <th>Subtotal</th>
                            </tr>
                        </thead>
                        <tbody id="cotizacionDetalle"></tbody>
                        <tfoot>
                            <tr class="total-row">
                                <td colspan="3"><strong>Total:</strong></td>
                                <td><strong id="totalCotizacion"></strong></td>
                            </tr>
                        </tfoot>
                    </table>
                    <div class="cotizacion-actions">
                        <button class="btn-success" id="btnAceptarCotizacion">Aceptar Cotización</button>
                        <button class="btn-secondary" onclick="window.print()">Imprimir</button>
                        <button class="btn-secondary" id="btnNuevaCotizacion">Nueva Cotización</button>
                    </div>
                </div>
            </main>
        </div>
    `;

    // Inicializar eventos
    initializeCotizacionPage();
}

function initializeCotizacionPage(): void {
    // Configurar fecha mínima y por defecto
    const fechaInput = document.getElementById('fechaEvento') as HTMLInputElement;
    if (fechaInput) {
        const hoy = new Date().toISOString().split('T')[0];
        fechaInput.min = hoy;
        fechaInput.value = obtenerProximoMartes();
    }

    // Event listeners
    const incluirAlimentacion = document.getElementById('incluirAlimentacion') as HTMLInputElement;
    const necesitaMesas = document.getElementById('necesitaMesas') as HTMLInputElement;
    const necesitaSillas = document.getElementById('necesitaSillas') as HTMLInputElement;
    const menu = document.getElementById('menu') as HTMLSelectElement;
    const cotizacionForm = document.getElementById('cotizacionForm') as HTMLFormElement;
    const btnLogin = document.getElementById('btnLogin');
    const btnAceptarCotizacion = document.getElementById('btnAceptarCotizacion');
    const btnNuevaCotizacion = document.getElementById('btnNuevaCotizacion');

    if (incluirAlimentacion) incluirAlimentacion.addEventListener('change', toggleAlimentacion);
    if (necesitaMesas) necesitaMesas.addEventListener('change', toggleMesas);
    if (necesitaSillas) necesitaSillas.addEventListener('change', toggleSillas);
    if (menu) menu.addEventListener('change', togglePrecioMenu);
    if (cotizacionForm) cotizacionForm.addEventListener('submit', generarCotizacion);
    if (btnLogin) btnLogin.addEventListener('click', () => {
        window.history.pushState({}, '', '/login');
        window.dispatchEvent(new PopStateEvent('popstate'));
    });
    if (btnAceptarCotizacion) btnAceptarCotizacion.addEventListener('click', aceptarCotizacion);
    if (btnNuevaCotizacion) btnNuevaCotizacion.addEventListener('click', nuevaCotizacion);
}

function obtenerProximoMartes(): string {
    const hoy = new Date();
    const diaSemana = hoy.getDay();
    const diasHastaMartes = (2 - diaSemana + 7) % 7 || 7;
    const proximoMartes = new Date(hoy);
    proximoMartes.setDate(hoy.getDate() + diasHastaMartes);
    return proximoMartes.toISOString().split('T')[0];
}

function toggleAlimentacion(): void {
    const checkbox = document.getElementById('incluirAlimentacion') as HTMLInputElement;
    const section = document.getElementById('alimentacionOptions') as HTMLElement;
    if (!checkbox || !section) return;
    
    section.style.display = checkbox.checked ? 'block' : 'none';
    const precioMenu = document.getElementById('precioMenu') as HTMLInputElement;
    if (!checkbox.checked && precioMenu) {
        precioMenu.value = '';
    } else {
        const precioMenuGroup = document.getElementById('precioMenuGroup') as HTMLElement;
        if (precioMenuGroup) precioMenuGroup.style.display = 'block';
    }
}

function toggleMesas(): void {
    const checkbox = document.getElementById('necesitaMesas') as HTMLInputElement;
    const input = document.getElementById('cantidadMesas') as HTMLInputElement;
    if (!checkbox || !input) return;
    
    input.style.display = checkbox.checked ? 'block' : 'none';
    if (!checkbox.checked) {
        input.value = '0';
    }
}

function toggleSillas(): void {
    const checkbox = document.getElementById('necesitaSillas') as HTMLInputElement;
    const input = document.getElementById('cantidadSillas') as HTMLInputElement;
    if (!checkbox || !input) return;
    
    input.style.display = checkbox.checked ? 'block' : 'none';
    if (!checkbox.checked) {
        input.value = '0';
    }
}

function togglePrecioMenu(): void {
    const precioInput = document.getElementById('precioMenu') as HTMLInputElement;
    if (precioInput) precioInput.value = '';
}

function generarCotizacion(e: Event): void {
    e.preventDefault();
    
    const nombreCliente = (document.getElementById('nombreCliente') as HTMLInputElement)?.value;
    const fechaEvento = (document.getElementById('fechaEvento') as HTMLInputElement)?.value;
    const numeroPersonas = parseInt((document.getElementById('numeroPersonas') as HTMLInputElement)?.value || '0');
    const tipoSalon = (document.getElementById('tipoSalon') as HTMLSelectElement)?.value;
    const incluirAlimentacion = (document.getElementById('incluirAlimentacion') as HTMLInputElement)?.checked || false;
    const necesitaMesas = (document.getElementById('necesitaMesas') as HTMLInputElement)?.checked || false;
    const cantidadMesas = parseInt((document.getElementById('cantidadMesas') as HTMLInputElement)?.value || '0');
    const necesitaSillas = (document.getElementById('necesitaSillas') as HTMLInputElement)?.checked || false;
    const cantidadSillas = parseInt((document.getElementById('cantidadSillas') as HTMLInputElement)?.value || '0');
    const necesitaMusica = (document.getElementById('necesitaMusica') as HTMLInputElement)?.checked || false;
    const bocinaAmbiental = (document.getElementById('bocinaAmbiental') as HTMLInputElement)?.checked || false;
    const menu = (document.getElementById('menu') as HTMLSelectElement)?.value;
    const precioMenu = parseFloat((document.getElementById('precioMenu') as HTMLInputElement)?.value || '0');
    
    if (!tipoSalon) {
        alert('Por favor, seleccione un tipo de salón.');
        return;
    }
    
    const items: CotizacionItem[] = [];
    let total = 0;
    
    let precioSalon = 0;
    let nombreSalon = '';
    
    switch(tipoSalon) {
        case 'coworking':
            precioSalon = PRECIOS.coworking;
            nombreSalon = 'Alquiler de Coworking';
            break;
        case 'grande-mesas':
            precioSalon = PRECIOS.salonGrandeMesas;
            nombreSalon = 'Salón Grande con Mesas';
            break;
        case 'grande-sillas':
            precioSalon = PRECIOS.salonGrandeSillas;
            nombreSalon = 'Salón Grande solo Sillas';
            break;
        case 'azul':
            precioSalon = PRECIOS.salonAzul;
            nombreSalon = 'Salón Azul con Mesa';
            break;
        case 'verde':
            precioSalon = PRECIOS.salonVerde;
            nombreSalon = 'Salón Verde con Mesa';
            break;
    }
    
    const costoSalon = precioSalon * numeroPersonas;
    items.push({
        concepto: nombreSalon,
        cantidad: numeroPersonas,
        precioUnitario: precioSalon,
        subtotal: costoSalon
    });
    total += costoSalon;
    
    if (incluirAlimentacion) {
        let precioAlimentacion = precioMenu;
        let descripcionMenu = '';
        
        if (precioAlimentacion <= 0) {
            alert('Por favor, ingrese el precio por persona para la alimentación.');
            return;
        }
        
        if (menu === 'pollo-naranja') {
            descripcionMenu = 'Cena: Pollo a la Naranja, Verduras Salteadas, Arroz y Té de Jamaica Caliente';
        } else {
            descripcionMenu = 'Cena: Menú Personalizado';
        }
        
        const costoAlimentacion = precioAlimentacion * numeroPersonas;
        items.push({
            concepto: descripcionMenu,
            cantidad: numeroPersonas,
            precioUnitario: precioAlimentacion,
            subtotal: costoAlimentacion
        });
        total += costoAlimentacion;
    }
    
    if (necesitaMesas && cantidadMesas > 0) {
        const costoMesas = PRECIOS.mesa * cantidadMesas;
        items.push({
            concepto: 'Alquiler de Mesas con Mantel',
            cantidad: cantidadMesas,
            precioUnitario: PRECIOS.mesa,
            subtotal: costoMesas
        });
        total += costoMesas;
    }
    
    if (necesitaSillas && cantidadSillas > 0) {
        const costoSillas = PRECIOS.silla * cantidadSillas;
        items.push({
            concepto: 'Alquiler de Sillas con Moño',
            cantidad: cantidadSillas,
            precioUnitario: PRECIOS.silla,
            subtotal: costoSillas
        });
        total += costoSillas;
    }
    
    if (necesitaMusica) {
        items.push({
            concepto: 'Música/Bocina',
            cantidad: 1,
            precioUnitario: PRECIOS.musica,
            subtotal: PRECIOS.musica
        });
        total += PRECIOS.musica;
    }
    
    if (bocinaAmbiental) {
        items.push({
            concepto: 'Bocina Ambiental para Salón Grande',
            cantidad: 1,
            precioUnitario: PRECIOS.bocinaAmbiental,
            subtotal: PRECIOS.bocinaAmbiental
        });
        total += PRECIOS.bocinaAmbiental;
    }
    
    mostrarCotizacion(nombreCliente, fechaEvento, numeroPersonas, items, total, tipoSalon);
}

function mostrarCotizacion(
    nombreCliente: string, 
    fechaEvento: string, 
    numeroPersonas: number, 
    items: CotizacionItem[], 
    total: number,
    tipoSalon: string
): void {
    cotizacionActual = {
        nombreCliente,
        fechaEvento,
        numeroPersonas,
        tipoSalon: obtenerTipoSalonNombre(tipoSalon),
        items,
        total,
        fechaCreacion: new Date().toISOString()
    };
    
    const cotNombreCliente = document.getElementById('cotNombreCliente');
    const cotFechaEvento = document.getElementById('cotFechaEvento');
    const cotNumeroPersonas = document.getElementById('cotNumeroPersonas');
    
    if (cotNombreCliente) cotNombreCliente.textContent = nombreCliente;
    if (cotFechaEvento) cotFechaEvento.textContent = formatearFecha(fechaEvento);
    if (cotNumeroPersonas) cotNumeroPersonas.textContent = numeroPersonas.toString();
    
    const tbody = document.getElementById('cotizacionDetalle');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    items.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.concepto}</td>
            <td>${item.cantidad}</td>
            <td>Q${item.precioUnitario.toFixed(2)}</td>
            <td>Q${item.subtotal.toFixed(2)}</td>
        `;
        tbody.appendChild(row);
    });
    
    const totalCotizacion = document.getElementById('totalCotizacion');
    if (totalCotizacion) totalCotizacion.textContent = `Q${total.toFixed(2)}`;
    
    const cotizacionSection = document.getElementById('cotizacionSection');
    if (cotizacionSection) {
        cotizacionSection.style.display = 'block';
        cotizacionSection.scrollIntoView({ behavior: 'smooth' });
    }
}

function formatearFecha(fecha: string): string {
    const fechaObj = new Date(fecha + 'T00:00:00');
    const opciones: Intl.DateTimeFormatOptions = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return fechaObj.toLocaleDateString('es-GT', opciones);
}

function nuevaCotizacion(): void {
    const form = document.getElementById('cotizacionForm') as HTMLFormElement;
    if (form) form.reset();
    
    const alimentacionOptions = document.getElementById('alimentacionOptions') as HTMLElement;
    const cantidadMesas = document.getElementById('cantidadMesas') as HTMLElement;
    const cantidadSillas = document.getElementById('cantidadSillas') as HTMLElement;
    const precioMenuGroup = document.getElementById('precioMenuGroup') as HTMLElement;
    const cotizacionSection = document.getElementById('cotizacionSection') as HTMLElement;
    
    if (alimentacionOptions) alimentacionOptions.style.display = 'none';
    if (cantidadMesas) cantidadMesas.style.display = 'none';
    if (cantidadSillas) cantidadSillas.style.display = 'none';
    if (precioMenuGroup) precioMenuGroup.style.display = 'none';
    if (cotizacionSection) cotizacionSection.style.display = 'none';
    
    const proximoMartes = obtenerProximoMartes();
    const fechaEvento = document.getElementById('fechaEvento') as HTMLInputElement;
    const numeroPersonas = document.getElementById('numeroPersonas') as HTMLInputElement;
    
    if (fechaEvento) fechaEvento.value = proximoMartes;
    if (numeroPersonas) numeroPersonas.value = '25';
    
    cotizacionActual = null;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function aceptarCotizacion(): Promise<void> {
    if (!cotizacionActual) {
        alert('No hay una cotización para aceptar. Por favor, genere una cotización primero.');
        return;
    }
    
    if (confirm('¿Está seguro de que desea aceptar esta cotización? Se guardará en el sistema.')) {
        try {
            const response = await fetch('http://localhost:3000/api/cotizaciones', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(cotizacionActual)
            });
            
            const data = await response.json();
            
            if (response.ok && data.success) {
                alert('Cotización aceptada y guardada exitosamente en la base de datos. El administrador podrá verla al iniciar sesión.');
            } else {
                throw new Error(data.error || 'Error al guardar la cotización');
            }
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
            console.error('Error:', error);
            alert(`Error al guardar la cotización. Por favor, asegúrese de que el servidor esté corriendo.\n\nError: ${errorMessage}`);
        }
    }
}

function obtenerTipoSalonNombre(tipoSalon: string): string {
    const nombres: Record<string, string> = {
        'coworking': 'Coworking',
        'grande-mesas': 'Salón Grande con Mesas',
        'grande-sillas': 'Salón Grande solo Sillas',
        'azul': 'Salón Azul con Mesa',
        'verde': 'Salón Verde con Mesa'
    };
    return nombres[tipoSalon] || 'N/A';
}

