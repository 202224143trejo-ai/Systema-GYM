// Muestra un mensaje de éxito (verde) o de error (rojo).
// Uso:
//   <Mensaje tipo="exito" texto="Cliente registrado" />
//   <Mensaje error={error} />   -> muestra el "mensaje" que regresó la API
function Mensaje({ tipo = 'error', texto, error }) {
  let contenido = texto;

  // Si se recibe un error de Axios, se toma el texto de "mensaje" que regresa la API
  if (!contenido && error) {
    if (error.response?.data?.mensaje) {
      contenido = error.response.data.mensaje;
    } else if (error.response) {
      contenido = 'Ocurrió un error. Intenta de nuevo.';
    } else {
      contenido = 'No se pudo conectar con el servidor.';
    }
  }

  // Si no hay nada que mostrar, no se dibuja nada
  if (!contenido) return null;

  const esExito = tipo === 'exito' && !error;

  const estilos = {
    padding: '10px 14px',
    margin: '12px 0',
    borderRadius: '6px',
    border: `1px solid ${esExito ? '#2e7d32' : '#c62828'}`,
    backgroundColor: esExito ? '#e8f5e9' : '#ffebee',
    color: esExito ? '#1b5e20' : '#b71c1c',
  };

  return (
    <div role={esExito ? 'status' : 'alert'} style={estilos}>
      {contenido}
    </div>
  );
}

export default Mensaje;