import { router } from '../utils/router';

const API_BASE_URL = 'http://localhost:3000/api';

export function renderLoginPage(): void {
    const app = document.getElementById('app');
    if (!app) return;

    // Agregar clase al body para estilos de login
    document.body.classList.add('login-page');

    app.innerHTML = `
        <div class="login-container">
            <div class="login-header">
                <h1>Iniciar Sesión</h1>
                <p>Acceso de Administrador</p>
            </div>

            <div class="error-message" id="errorMessage"></div>

            <form class="login-form" id="loginForm">
                <div class="form-group">
                    <label for="username">Usuario:</label>
                    <input type="text" id="username" placeholder="Ingrese su usuario" required autofocus>
                </div>

                <div class="form-group">
                    <label for="password">Contraseña:</label>
                    <input type="password" id="password" placeholder="Ingrese su contraseña" required>
                </div>

                <button type="submit" class="btn-primary" style="width: 100%; margin-top: 10px;">Iniciar Sesión</button>
            </form>

            <div class="back-link">
                <a href="#" id="backLink">← Volver a la página principal</a>
            </div>
        </div>
    `;

    // Verificar si ya hay un token de sesión guardado
    const tokenGuardado = localStorage.getItem('adminToken');
    if (tokenGuardado) {
        fetch(`${API_BASE_URL}/cotizaciones`, {
            headers: {
                'Authorization': `Bearer ${tokenGuardado}`
            }
        })
        .then(response => {
            if (response.ok) {
                router.navigate('/admin');
            } else {
                localStorage.removeItem('adminToken');
            }
        })
        .catch(() => {
            localStorage.removeItem('adminToken');
        });
    }

    // Event listeners
    const loginForm = document.getElementById('loginForm') as HTMLFormElement;
    const backLink = document.getElementById('backLink');

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    if (backLink) {
        backLink.addEventListener('click', (e) => {
            e.preventDefault();
            router.navigate('/');
        });
    }
}

async function handleLogin(e: Event): Promise<void> {
    e.preventDefault();
    
    const usernameInput = document.getElementById('username') as HTMLInputElement;
    const passwordInput = document.getElementById('password') as HTMLInputElement;
    const errorMessage = document.getElementById('errorMessage') as HTMLElement;
    const submitButton = (e.target as HTMLFormElement).querySelector('button[type="submit"]') as HTMLButtonElement;
    
    if (!usernameInput || !passwordInput || !errorMessage || !submitButton) return;

    const username = usernameInput.value;
    const password = passwordInput.value;
    
    submitButton.disabled = true;
    submitButton.textContent = 'Iniciando sesión...';
    errorMessage.style.display = 'none';
    
    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            localStorage.setItem('adminToken', data.token);
            localStorage.setItem('adminUsername', data.admin.username);
            router.navigate('/admin');
        } else {
            errorMessage.textContent = data.error || 'Usuario o contraseña incorrectos. Por favor, intente nuevamente.';
            errorMessage.style.display = 'block';
            passwordInput.value = '';
            usernameInput.focus();
        }
    } catch (error) {
        console.error('Error:', error);
        errorMessage.textContent = 'Error de conexión. Por favor, asegúrese de que el servidor esté corriendo en http://localhost:3000';
        errorMessage.style.display = 'block';
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Iniciar Sesión';
    }
}

