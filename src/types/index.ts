// Tipos e interfaces para el sistema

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

export interface Admin {
    id: number;
    username: string;
}

export interface Estadisticas {
    total: number;
    totalIngresos: number;
    totalPersonas: number;
    promedioPorEvento: number;
}

export interface SessionData {
    adminId: number;
    username: string;
    loginTime: Date;
}

export interface LoginRequest {
    username: string;
    password: string;
}

export interface LoginResponse {
    success: boolean;
    token?: string;
    admin?: Admin;
    error?: string;
}

export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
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

