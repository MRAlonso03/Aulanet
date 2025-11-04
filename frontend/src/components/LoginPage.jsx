import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const LoginPage = ({ onLogin }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Simulación de login - reemplazar con tu API real
      if (email === 'profesor@aulanet.edu' && password === 'password123') {
        const userData = {
          user: { 
            usuario_id: 1, 
            nombre: 'Profesora Liliana', 
            email: 'profesor@aulanet.edu',
            rol: 'profesor'
          },
          token: 'demo-token-12345'
        };
        
        // Llamar a la función onLogin del padre (App.jsx)
        if (onLogin) {
          onLogin(userData);
        } else {
          // Fallback: guardar en localStorage y navegar
          localStorage.setItem('token', userData.token);
          localStorage.setItem('user', JSON.stringify(userData.user));
          navigate("/dashboard");
        }
      } else {
        alert('Credenciales incorrectas. Usa: profesor@aulanet.edu / password123');
      }
    } catch (error) {
      alert('Error al iniciar sesión: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // Función para login con Google (puedes implementarla después)
    alert('Login con Google - Funcionalidad por implementar');
  };

  const handleSignUp = () => {
    // Función para registro (puedes implementarla después)
    alert('Registro - Funcionalidad por implementar');
  };

  const handleForgotPassword = () => {
    // Función para recuperar contraseña (puedes implementarla después)
    alert('Recuperar contraseña - Funcionalidad por implementar');
  };

  return (
    <div style={{ 
      display: 'flex', 
      height: '100vh', 
      backgroundColor: 'white',
      fontFamily: 'Montserrat, sans-serif'
    }}>
      
      {/* Columna izquierda - Formulario */}
      <div style={{
        width: '50%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        position: 'relative'
      }}>
        
        {/* Logo */}
        <div style={{
          position: 'absolute',
          top: '2rem',
          left: '2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <img 
            src="https://i.postimg.cc/B6XgCnRm/Logo.png" 
            alt="AULANET Logo"
            style={{
              width: '45px',
              height: '45px',
              objectFit: 'contain',
              borderRadius: '8px'
            }}
            onError={(e) => {
              e.target.style.display = 'none';
              const parent = e.target.parentElement;
              parent.innerHTML = `
                <div style="
                  width: 45px;
                  height: 45px;
                  background: #1C1F33;
                  border-radius: 8px;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  color: white;
                  font-weight: bold;
                  font-size: 14px;
                ">AN</div>
                <span style="
                  fontFamily: 'aboreto',
                  fontSize: '1.25rem',
                  fontWeight: '20',
                  letterSpacing: '0.025em',
                  color: '#1C1F33'
                ">AULANET</span>
              `;
            }}
          />
          <span style={{
            fontFamily: 'aboreto',
            fontSize: '1.25rem',
            fontWeight: '20',
            letterSpacing: '0.025em',
            color: '#1C1F33'
          }}>
            AULANET
          </span>
        </div>

        {/* Contenido */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          width: '100%',
          maxWidth: '400px'
        }}>
          
          {/* Icono de usuario con imagen */}
          <div style={{
            width: '100px',
            height: '100px',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <img 
              src="https://i.postimg.cc/TY7nt6Jb/avatar.png" 
              alt="User Icon"
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: '50%',
              }}
              onError={(e) => {
                e.target.style.display = 'none';
                const parent = e.target.parentElement;
                parent.innerHTML = `
                  <div style="
                    width: 100px;
                    height: 100px;
                    background: #f0f0f0;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 2px solid #1C1F33;
                  ">
                    <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="12" cy="8" r="4" stroke="#1C1F33" stroke-width="2"/>
                      <path d="M6 20C6 17.7909 7.79086 16 10 16H14C16.2091 16 18 17.7909 18 20V21H6V20Z" stroke="#1C1F33" stroke-width="2"/>
                    </svg>
                  </div>
                `;
              }}
            />
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit} style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.25rem'
          }}>
            
            {/* Email */}
            <div>
              <label style={{
                display: 'block',
                fontFamily: "'montserrat', sans-serif",
                fontSize: '0.875rem',
                fontWeight: '500',
                color: '#1C1F33',
                marginBottom: '0.5rem'
              }}>
                E-mail
              </label>
              <input
                type="email"
                placeholder="profesor@aulanet.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                style={{
                  width: '100%',
                  border: '1px solid #D1D5DB',
                  borderRadius: '0.5rem',
                  padding: '0.75rem 1rem',
                  fontSize: '0.875rem',
                  outline: 'none',
                  transition: 'border-color 0.2s',
                  backgroundColor: isLoading ? '#f9f9f9' : 'white'
                }}
                onFocus={(e) => e.target.style.borderColor = '#1C1F33'}
                onBlur={(e) => e.target.style.borderColor = '#D1D5DB'}
                required
              />
            </div>

            {/* Password */}
            <div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.5rem'
              }}>
                <label style={{
                  display: 'block',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  color: '#1C1F33'
                }}>
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  style={{
                    fontSize: '0.875rem',
                    color: '#3A506B',
                    textDecoration: 'none',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0
                  }}
                  onMouseOver={(e) => e.target.style.textDecoration = 'underline'}
                  onMouseOut={(e) => e.target.style.textDecoration = 'none'}
                  disabled={isLoading}
                >
                  Forgot Password?
                </button>
              </div>
              <input
                type="password"
                placeholder="password123"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                style={{
                  width: '100%',
                  border: '1px solid #D1D5DB',
                  borderRadius: '0.5rem',
                  padding: '0.75rem 1rem',
                  fontSize: '0.875rem',
                  outline: 'none',
                  transition: 'border-color 0.2s',
                  backgroundColor: isLoading ? '#f9f9f9' : 'white'
                }}
                onFocus={(e) => e.target.style.borderColor = '#1C1F33'}
                onBlur={(e) => e.target.style.borderColor = '#D1D5DB'}
                required
              />
            </div>

            {/* Botón Sign in */}
            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%',
                backgroundColor: isLoading ? '#6B7280' : '#1C1F33',
                color: 'white',
                padding: '0.75rem',
                borderRadius: '0.5rem',
                fontWeight: '600',
                border: 'none',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                fontSize: '0.875rem',
                marginTop: '0.5rem',
                transition: 'background-color 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem'
              }}
              onMouseOver={(e) => {
                if (!isLoading) e.target.style.backgroundColor = '#3A506B';
              }}
              onMouseOut={(e) => {
                if (!isLoading) e.target.style.backgroundColor = '#1C1F33';
              }}
            >
              {isLoading ? (
                <>
                  <div style={{
                    width: '16px',
                    height: '16px',
                    border: '2px solid transparent',
                    borderTop: '2px solid white',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }}></div>
                  Iniciando sesión...
                </>
              ) : (
                'Sign in'
              )}
            </button>

            {/* Información de demo */}
            <div style={{
              padding: '0.75rem',
              backgroundColor: '#f0f8ff',
              borderRadius: '0.5rem',
              border: '1px solid #d1ecf1',
              fontSize: '0.75rem',
              color: '#0c5460',
              textAlign: 'center',
              marginTop: '1rem'
            }}>
              <strong>Demo:</strong> profesor@aulanet.edu / password123
            </div>

            {/* Divider */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              margin: '1.5rem 0'
            }}>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#D1D5DB' }}></div>
              <span style={{ fontSize: '0.875rem', color: '#6B7280' }}>or</span>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#D1D5DB' }}></div>
            </div>

            {/* Google login */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
                border: '1px solid #D1D5DB',
                borderRadius: '0.5rem',
                padding: '0.75rem',
                backgroundColor: isLoading ? '#f9f9f9' : 'white',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                fontSize: '0.875rem',
                fontWeight: '500',
                transition: 'background-color 0.2s',
                opacity: isLoading ? 0.6 : 1
              }}
              onMouseOver={(e) => {
                if (!isLoading) e.target.style.backgroundColor = '#F9FAFB';
              }}
              onMouseOut={(e) => {
                if (!isLoading) e.target.style.backgroundColor = 'white';
              }}
            >
              <img
                src="https://www.svgrepo.com/show/355037/google.svg"
                alt="Google"
                style={{ width: '1.25rem', height: '1.25rem' }}
              />
              <span>Sign in with Google</span>
            </button>

            {/* Sign up link */}
            <p style={{
              textAlign: 'center',
              fontSize: '0.875rem',
              color: '#6B7280',
              marginTop: '2rem'
            }}>
              Don't have an account?{" "}
              <button
                type="button"
                onClick={handleSignUp}
                style={{
                  color: '#1C1F33',
                  fontWeight: '600',
                  textDecoration: 'none',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0
                }}
                onMouseOver={(e) => e.target.style.textDecoration = 'underline'}
                onMouseOut={(e) => e.target.style.textDecoration = 'none'}
                disabled={isLoading}
              >
                Sign up
              </button>
            </p>
          </form>
        </div>
      </div>

      {/* Columna derecha - Imagen */}
      <div style={{
        width: '50%',
        backgroundImage: "url('https://img.freepik.com/vector-gratis/diseno-patrones-fisuras-papeleria-escolar-doodle_107791-9605.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        position: 'relative'
      }}>
        {/* Overlay para mejor legibilidad del contenido futuro */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(28, 31, 51, 0.1)'
        }}></div>
      </div>

      {/* Estilos CSS para la animación de loading */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

const handleSubmit = async (e) => {
  e.preventDefault();
  setIsLoading(true);

  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email,
        password: password
      })
    });

    const data = await response.json();

    if (response.ok) {
      // Llamar a la función onLogin del padre (App.jsx)
      if (onLogin) {
        onLogin(data);
      } else {
        // Fallback: guardar en localStorage y navegar
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        navigate("/dashboard");
      }
    } else {
      alert(data.error || 'Credenciales incorrectas');
    }
  } catch (error) {
    alert('Error al iniciar sesión: ' + error.message);
  } finally {
    setIsLoading(false);
  }
};

export default LoginPage;