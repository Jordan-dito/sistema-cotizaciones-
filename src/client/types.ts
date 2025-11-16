// Tipos compartidos para el cliente
export interface CotizacionItem {
    concepto: string;
    cantidad: number;
    precioUnitario: number;
    subtotal: number;
}

export interface Cotizacion {
    id?: number;
    nombreCliente: string;
    fechaEvento: string;
    numeroPersonas: number;
    tipoSalon: string;
    items: CotizacionItem[];
    total: number;
    estado?: string;
    fechaCreacion?: string;
    fechaAceptacion?: string;
}

export interface Estadisticas {
    total: number;
    totalIngresos: number;
    totalPersonas: number;
    promedioPorEvento: number;
}

export interface Precios {
    coworking: number;
    salonGrandeMesas: number;
    salonGrandeSillas: number;
    salonAzul: number;
    salonVerde: number;
    mesa: number;
    silla: number;
    musica: number;
    bocinaAmbiental: number;
}

