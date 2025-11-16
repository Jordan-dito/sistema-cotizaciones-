import { router } from './utils/router';
import { renderCotizacionPage } from './components/CotizacionPage';
import { renderLoginPage } from './components/LoginPage';
import { renderAdminPage } from './components/AdminPage';

// Configurar rutas
router.addRoute('/', () => {
    renderCotizacionPage();
});

router.addRoute('/login', () => {
    renderLoginPage();
});

router.addRoute('/admin', () => {
    renderAdminPage();
});

// Inicializar router cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    router.start();
});

// Manejar clics en enlaces para evitar recarga de página
document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const link = target.closest('a[href]') as HTMLAnchorElement;
    
    if (link && link.href.startsWith(window.location.origin)) {
        e.preventDefault();
        const path = new URL(link.href).pathname;
        router.navigate(path);
    }
});

