// Router simple para SPA
export type RouteHandler = () => void;

export interface Route {
    path: string;
    handler: RouteHandler;
}

class Router {
    private routes: Route[] = [];
    private currentPath: string = '';

    constructor() {
        // Escuchar cambios en la URL
        window.addEventListener('popstate', () => {
            this.handleRoute();
        });
    }

    addRoute(path: string, handler: RouteHandler): void {
        this.routes.push({ path, handler });
    }

    navigate(path: string): void {
        if (path !== this.currentPath) {
            window.history.pushState({}, '', path);
            this.handleRoute();
        }
    }

    private handleRoute(): void {
        const path = window.location.pathname || '/';
        this.currentPath = path;

        // Buscar ruta que coincida
        const route = this.routes.find(r => {
            if (r.path === '*') return true; // Ruta catch-all
            if (r.path === path) return true;
            // Soporte para rutas con parámetros simples
            const routePattern = r.path.replace(/:\w+/g, '[^/]+');
            const regex = new RegExp(`^${routePattern}$`);
            return regex.test(path);
        });

        if (route) {
            route.handler();
        } else {
            // Ruta no encontrada, redirigir a home
            this.navigate('/');
        }
    }

    start(): void {
        this.handleRoute();
    }
}

export const router = new Router();

