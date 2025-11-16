import { Cotizacion, CotizacionItem, Precios } from './types';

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

// Variable global para almacenar la cotización actual
let cotizacionActual: Cotizacion | null = null;

// Inicializar fecha mínima como hoy
document.addEventListener('DOMContentLoaded', (): void => {
    const fechaInput = document.getElementById('fechaEvento') as HTMLInputElement;
    if (!fechaInput) return;
    
    const hoy = new Date().toISOString().split('T')[0];
    fechaInput.min = hoy;
    
    // Configurar fecha por defecto (próximo martes)
    const proximoMartes = obtenerProximoMartes();
    fechaInput.value = proximoMartes;
    
    // Event listeners
    const incluirAlimentacion = document.getElementById('incluirAlimentacion') as HTMLInputElement;
    const necesitaMesas = document.getElementById('necesitaMesas') as HTMLInputElement;
    const necesitaSillas = document.getElementById('necesitaSillas') as HTMLInputElement;
    const menu = document.getElementById('menu') as HTMLSelectElement;
    const cotizacionForm = document.getElementById('cotizacionForm') as HTMLFormElement;
    
    if (incluirAlimentacion) incluirAlimentacion.addEventListener('change', toggleAlimentacion);
    if (necesitaMesas) necesitaMesas.addEventListener('change', toggleMesas);
    if (necesitaSillas) necesitaSillas.addEventListener('change', toggleSillas);
    if (menu) menu.addEventListener('change', togglePrecioMenu);
    if (cotizacionForm) cotizacionForm.addEventListener('submit', generarCotizacion);
});

function obtenerProximoMartes(): string {
    const hoy = new Date();
    const diaSemana = hoy.getDay();
    const diasHastaMartes = (2 - diaSemana + 7) % 7 || 7; // 2 = martes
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
    
    // Obtener valores del formulario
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
    
    // Validar que se haya seleccionado un salón
    if (!tipoSalon) {
        alert('Por favor, seleccione un tipo de salón.');
        return;
    }
    
    // Calcular costos
    const items: CotizacionItem[] = [];
    let total = 0;
    
    // Costo del salón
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
    
    // Alimentación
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
    
    // Mesas adicionales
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
    
    // Sillas adicionales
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
    
    // Música/Bocina
    if (necesitaMusica) {
        items.push({
            concepto: 'Música/Bocina',
            cantidad: 1,
            precioUnitario: PRECIOS.musica,
            subtotal: PRECIOS.musica
        });
        total += PRECIOS.musica;
    }
    
    // Bocina Ambiental
    if (bocinaAmbiental) {
        items.push({
            concepto: 'Bocina Ambiental para Salón Grande',
            cantidad: 1,
            precioUnitario: PRECIOS.bocinaAmbiental,
            subtotal: PRECIOS.bocinaAmbiental
        });
        total += PRECIOS.bocinaAmbiental;
    }
    
    // Mostrar cotización
    mostrarCotizacion(nombreCliente, fechaEvento, numeroPersonas, items, total);
}

function mostrarCotizacion(
    nombreCliente: string, 
    fechaEvento: string, 
    numeroPersonas: number, 
    items: CotizacionItem[], 
    total: number
): void {
    // Guardar cotización actual
    cotizacionActual = {
        nombreCliente,
        fechaEvento,
        numeroPersonas,
        tipoSalon: obtenerTipoSalonNombre(),
        items,
        total,
        fechaCreacion: new Date().toISOString()
    };
    
    // Actualizar header
    const cotNombreCliente = document.getElementById('cotNombreCliente');
    const cotFechaEvento = document.getElementById('cotFechaEvento');
    const cotNumeroPersonas = document.getElementById('cotNumeroPersonas');
    
    if (cotNombreCliente) cotNombreCliente.textContent = nombreCliente;
    if (cotFechaEvento) cotFechaEvento.textContent = formatearFecha(fechaEvento);
    if (cotNumeroPersonas) cotNumeroPersonas.textContent = numeroPersonas.toString();
    
    // Actualizar tabla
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
    
    // Actualizar total
    const totalCotizacion = document.getElementById('totalCotizacion');
    if (totalCotizacion) totalCotizacion.textContent = `Q${total.toFixed(2)}`;
    
    // Mostrar sección de cotización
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

function limpiarFormulario(): void {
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
    
    // Restaurar fecha por defecto
    const proximoMartes = obtenerProximoMartes();
    const fechaEvento = document.getElementById('fechaEvento') as HTMLInputElement;
    const numeroPersonas = document.getElementById('numeroPersonas') as HTMLInputElement;
    
    if (fechaEvento) fechaEvento.value = proximoMartes;
    if (numeroPersonas) numeroPersonas.value = '25';
}

function imprimirCotizacion(): void {
    window.print();
}

function exportarPDF(): void {
    alert('Función de exportar PDF próximamente disponible. Por ahora puede usar la función de imprimir y guardar como PDF.');
}

function nuevaCotizacion(): void {
    limpiarFormulario();
    cotizacionActual = null;
    const cotizacionSection = document.getElementById('cotizacionSection');
    if (cotizacionSection) {
        cotizacionSection.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
            cotizacionSection.style.display = 'none';
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 300);
    }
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

function obtenerTipoSalonNombre(): string {
    const tipoSalon = (document.getElementById('tipoSalon') as HTMLSelectElement)?.value;
    const nombres: Record<string, string> = {
        'coworking': 'Coworking',
        'grande-mesas': 'Salón Grande con Mesas',
        'grande-sillas': 'Salón Grande solo Sillas',
        'azul': 'Salón Azul con Mesa',
        'verde': 'Salón Verde con Mesa'
    };
    return nombres[tipoSalon] || 'N/A';
}

// Exportar funciones globales
declare global {
    interface Window {
        limpiarFormulario: () => void;
        imprimirCotizacion: () => void;
        exportarPDF: () => void;
        nuevaCotizacion: () => void;
        aceptarCotizacion: () => Promise<void>;
    }
}

window.limpiarFormulario = limpiarFormulario;
window.imprimirCotizacion = imprimirCotizacion;
window.exportarPDF = exportarPDF;
window.nuevaCotizacion = nuevaCotizacion;
window.aceptarCotizacion = aceptarCotizacion;

