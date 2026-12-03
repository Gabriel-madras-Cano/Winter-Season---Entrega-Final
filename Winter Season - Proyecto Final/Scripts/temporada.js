//Detectar qué temporada eligió el usuario en la URL "?estacion=..."
const parametros = new URLSearchParams(window.location.search);
let estacionElegida = (parametros.get("estacion") || "primavera")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

//Cambiar el título de la página en base a la temporada elegida...
const tituloPagina = document.getElementById("titulo-temporada");
if (tituloPagina) {
    const titulos = {
        invierno: "Alquileres de Invierno",
        primavera: "Alquileres de Primavera",
        verano: "Alquileres de Verano",
        otono: "Alquileres de Otoño"
    };
    tituloPagina.textContent = titulos[estacionElegida] || "Nuestros Alquileres";
}

//Buscar y cargar los datos desde propiedades.json...
const contenedor = document.getElementById("contenedor-tarjetas");

fetch("./propiedades.json")
    .then(respuesta => {
        if (!respuesta.ok) {
            throw new Error("No se pudo cargar el archivo propiedades.json");
        }
        return respuesta.json();
    })
    .then(propiedades => {
        if (!contenedor) return;

        // Filtrar por la estación elegida
        const filtradas = propiedades.filter(prop => prop.temporada === estacionElegida);

        if (filtradas.length === 0) {
            contenedor.innerHTML = `<p>No hay propiedades disponibles para esta temporada.</p>`;
            return;
        }

        // Generar las tarjetas con las clases CSS (que salió bien por suerte)
        contenedor.innerHTML = filtradas.map(prop => {
            const itemsExtra = prop.caracteristicas
                .map(texto => `<li class="tarjeta-item">${texto}</li>`)
                .join("");

            return `
              <div class="tarjeta">
                <div class="tarjeta-cuerpo">
                  <img class="tarjeta-img" src="${prop.imagen}" alt="${prop.titulo}">
                  <div class="tarjeta-info-temp ${prop.temporada}">
                    <p>${prop.nombreTemporada}</p>
                    <img src="${prop.iconoTemporada}" class="logo-png" alt="${prop.altIcono}">
                  </div>
                  <div class="tarjeta-info">
                      <h4 class="tarjeta-titulo">${prop.titulo}</h4>
                      <ul class="tarjeta-lista">
                        <li class="tarjeta-item"><span>${prop.ubicacionDestacada}</span> - ${prop.ubicacionDetalle}</li>
                        ${itemsExtra}
                      </ul>
                      <p class="tarjeta-precio">${prop.precio}</p>
                      <p class="tarjeta-oferta">${prop.oferta}</p>
                  </div>
                  <div class="tarjeta-boton">
                    <a href="${prop.enlaceReserva}" class="boton">RESERVAR</a>
                  </div>
                </div>
              </div>
            `;
        }).join("");
    })
    .catch(error => {
        console.error("Error:", error);
        if (contenedor) {
            contenedor.innerHTML = `<p>Hubo un problema al cargar los destinos. Revisá que estés usando Live Server.</p>`;
        }
    });