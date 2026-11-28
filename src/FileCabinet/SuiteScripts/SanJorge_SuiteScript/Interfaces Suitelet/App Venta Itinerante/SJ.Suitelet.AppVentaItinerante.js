// Notas del archivo:
// - Secuencia de comando:
//      - SanJorge SL App Venta Itinerante (customscript_sj_sl_app_venta_itin)
// - Para que sirve:
//      - La app de la vendedora en la campaña, para tablet: busca o crea al cliente, arma la
//        cotizacion, crea la estimacion y comparte su PDF por WhatsApp
// - Es interno: se entra con el usuario de NetSuite
// - La campaña se configura en el registro SJ Campaña Venta Itinerante (customrecord_sj_camp_venta_itin)

/**
 * @NApiVersion 2.1
 * @NScriptType Suitelet
 */
define(['./lib/SJ.Library.Search', './lib/SJ.Library.Helper', 'N'],

    function (objSearch, objHelper, N) {

        const { log, file, error, runtime, https } = N;

        /******************/

        /**
         * El usuario de NetSuite que esta usando la app
         *
         * @returns {Object} { id, nombre }
         */
        function getUsuario() {
            let user = runtime.getCurrentUser();

            return { id: String(user.id), nombre: user.name };
        }

        /**
         * Obtiene una campaña del usuario, con todos sus datos
         *
         * Lo usan todos los metodos que reciben un campana_id: si el usuario no esta en esa campaña,
         * o ya no esta activa o vigente, no sigue.
         *
         * @param {Object} data - { campana_id }
         * @returns {Object} la campaña, con el token de apiperu.dev incluido
         */
        function getCampana(data) {

            // Validar datos
            if (!data.campana_id) {
                var customError = error.create(
                    {
                        name: 'MISSING_PARAMETER',
                        message: 'The campana_id is required.',
                        notifyOff: false
                    }
                );
                throw customError;
            }

            // Obtener datos
            let campanas = objSearch.getDataCampanas(getUsuario().id, data.campana_id);

            if (!campanas.length) {
                var customError = error.create(
                    {
                        name: 'CAMPANA_NOT_ALLOWED',
                        message: 'Tu usuario no esta en esta campaña, o la campaña ya no esta activa o vigente.',
                        notifyOff: false
                    }
                );
                throw customError;
            }

            return campanas[0];
        }

        /**
         * Lo que la pagina puede saber de una campaña
         *
         * El token de apiperu.dev y los ids de la configuracion se quedan en el Suitelet.
         *
         * @param {Object} campana - Como la devuelve getDataCampanas
         * @returns {Object}
         */
        function campanaParaLaPagina(campana) {
            return {
                id: campana.id,
                nombre: campana.nombre,
                almacen: campana.almacen,
                lista_precios: campana.lista_precios,
                dias_vigencia: campana.dias_vigencia,
                correo_obligatorio: campana.correo_obligatorio,
                bloquear_ruc: campana.bloquear_ruc
            };
        }

        /******************/

        /**
         * Obtiene el usuario y sus campañas, para que la pagina sepa a cual entrar
         *
         * @returns {Object} { usuario, campanas }
         */
        function getCampanas() {
            let usuario = getUsuario();
            let campanas = objSearch.getDataCampanas(usuario.id).map(campanaParaLaPagina);

            return { usuario, campanas };
        }

        /**
         * Obtiene lo que la pagina necesita para empezar a vender en una campaña: sus datos, sus
         * articulos con precio y las cotizaciones de hoy
         *
         * @param {Object} data - { campana_id }
         * @returns {Object} { campana, articulos, cotizaciones }
         */
        function getInicio(data) {
            let campana = getCampana(data);

            return {
                campana: campanaParaLaPagina(campana),
                articulos: objSearch.getDataArticulos(campana.articulo_ids, campana.lista_precios_id),
                cotizaciones: objSearch.getDataCotizaciones(campana.almacen_id, true)
            };
        }

        /**
         * Obtiene las cotizaciones de una campaña, de hoy o todas
         *
         * @param {Object} data - { campana_id, fecha } con fecha 'hoy' o 'todas'
         * @returns {Array}
         */
        function getCotizaciones(data) {
            let campana = getCampana(data);

            return objSearch.getDataCotizaciones(campana.almacen_id, data.fecha !== 'todas');
        }

        /**
         * Revisa que el documento sea un DNI (8 digitos) o un RUC (11, empieza en 10, 15, 17 o 20)
         *
         * La pagina ya lo valida; se repite aqui porque el servidor no confia en la pagina.
         *
         * @param {string} documento
         */
        function validarDocumento(documento) {
            let ok = /^\d{8}$/.test(documento) || /^(10|15|17|20)\d{9}$/.test(documento);

            if (!ok) {
                var customError = error.create(
                    {
                        name: 'INVALID_DOCUMENT',
                        message: 'Ingresa 8 digitos (DNI) u 11 (RUC que empiece en 10, 15, 17 o 20).',
                        notifyOff: false
                    }
                );
                throw customError;
            }
        }

        /**
         * Consulta un RUC o DNI en apiperu.dev, con el token de la campaña
         *
         * Es la misma API que usa el User Event "PE UE Customer Vendor" (ADR 0004).
         *
         * SI FALLA, LA VENTA SIGUE
         * Si la API no responde, no encuentra el documento o falta el token, no se lanza error:
         * la vendedora escribe los datos a mano. Por eso devuelve { api: null } y dice si fue
         * porque la API fallo (api_error) o porque no encontro el documento.
         *
         * @param {string} token
         * @param {string} documento
         * @returns {Object} { api, api_error }
         */
        function consultarApiperu(token, documento) {
            let esRuc = documento.length === 11;

            if (!token) {
                log.error('consultarApiperu', 'La campaña no tiene token de apiperu.dev');
                return { api: null, api_error: true };
            }

            let respuesta;
            try {
                respuesta = https.get({
                    url: `https://apiperu.dev/api/${esRuc ? 'ruc' : 'dni'}/${documento}`,
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                });
            } catch (err) {
                log.error('consultarApiperu', err);
                return { api: null, api_error: true };
            }

            let cuerpo = {};
            try {
                cuerpo = JSON.parse(respuesta.body || '{}');
            } catch (err) {
                cuerpo = {};
            }

            // Debug (sin el token)
            log.debug('consultarApiperu', { documento, code: respuesta.code, success: cuerpo.success, message: cuerpo.message });

            // 404 o success: false es que no lo encontro; otro codigo es que la API fallo
            if (respuesta.code !== 200 || !cuerpo.success || !cuerpo.data) {
                let noEncontrado = respuesta.code === 404 || (respuesta.code === 200 && !cuerpo.success);
                return { api: null, api_error: !noEncontrado };
            }

            let d = cuerpo.data;

            if (!esRuc) {
                let nombres = [d.nombres, d.apellido_paterno, d.apellido_materno].map(v => String(v || '').trim());
                return {
                    api: {
                        nombre: nombres.filter(Boolean).join(' ') || d.nombre_completo || '',
                        nombres: nombres[0],
                        apellido_paterno: nombres[1],
                        apellido_materno: nombres[2]
                    },
                    api_error: false
                };
            }

            // El ubigeo puede venir como "ubigeo_sunat" o como lista [departamento, provincia, distrito]
            let codigo = d.ubigeo_sunat || (Array.isArray(d.ubigeo) ? d.ubigeo[2] : d.ubigeo) || '';
            let ubigeo = objSearch.getDataUbigeoPorCodigo(codigo);

            return {
                api: {
                    nombre: d.nombre_o_razon_social || '',
                    direccion: d.direccion || '',
                    estado: d.estado || '',
                    condicion: d.condicion || '',
                    ubigeo: ubigeo ? ubigeo.codigo : String(codigo),
                    ubigeo_id: ubigeo ? ubigeo.id : null,
                    ubigeo_nombre: ubigeo ? ubigeo.nombre : null
                },
                api_error: false
            };
        }

        /**
         * Busca al cliente por su RUC o DNI: primero en NetSuite y, si no esta, en apiperu.dev
         *
         * Si el cliente existe no se consulta la API: se usan sus datos de NetSuite.
         *
         * @param {Object} data - { campana_id, documento }
         * @returns {Object} { existe: true, cliente } o { existe: false, api, api_error }
         */
        function buscarCliente(data) {
            let campana = getCampana(data);
            let documento = String(data.documento || '').trim();

            validarDocumento(documento);

            let cliente = objSearch.getDataClientePorDocumento(documento);

            if (cliente) {
                return { existe: true, cliente };
            }

            let consulta = consultarApiperu(campana.token_apiperu, documento);

            return { existe: false, api: consulta.api, api_error: consulta.api_error };
        }

        /**
         * Obtiene la lista de distritos (PE Ubigeo), para elegir el de la direccion
         *
         * @returns {Array} [{ id, codigo, nombre }]
         */
        function getUbigeos() {
            return objSearch.getDataUbigeos();
        }

        /******************/

        /**
         * Defines the Suitelet script trigger point.
         * @param {Object} scriptContext
         * @param {ServerRequest} scriptContext.request - Incoming request
         * @param {ServerResponse} scriptContext.response - Suitelet response
         * @since 2015.2
         */
        function onRequest(scriptContext) {

            /**
             * Con GET devuelve la pagina, y con POST los datos que la pagina pide. El metodo
             * viaja en el cuerpo: { "method": "getCampanas" }. Es la misma forma del Suitelet
             * App Pedidos Recorrido.
             *
             * LA PAGINA SALE TAL CUAL
             * La plantilla se escribe como esta en el File Cabinet, sin pasar por N/render.
             * Con FreeMarker de por medio, cada ${} del JavaScript de la pagina lo
             * interpretaria FreeMarker. Todo lo que la pagina necesita lo pide despues, por
             * POST a esta misma URL.
             *
             * SIN CORS NI TOKEN
             * La pagina y el Suitelet estan en el mismo dominio de NetSuite, y el acceso lo
             * controla NetSuite: hace falta una sesion, y el despliegue solo deja entrar a los
             * roles de su audiencia. Ademas, cada metodo revisa que el usuario este en la campaña.
             */

            if (scriptContext.request.method == 'GET') {

                // Renderizar HTML
                scriptContext.response.write(file.load('./template/venta-itinerante.html').getContents());
            } else { // POST

                // Obtener datos enviados por peticion HTTP - body
                let data = JSON.parse(scriptContext.request.body || '{}');
                let method = data.method || null;

                // Respuesta
                let response = {
                    code: '400',
                    status: 'error',
                    method: method
                };

                try {
                    // Validar el metodo
                    if (!method) {
                        var customError = error.create(
                            {
                                name: 'MISSING_METHOD',
                                message: 'No method was specified.',
                                notifyOff: false
                            }
                        );
                        throw customError;
                    }

                    let results = [];

                    switch (method) {

                        case 'getCampanas':
                            results = getCampanas();
                            break;

                        case 'getInicio':
                            results = getInicio(data);
                            break;

                        case 'getCotizaciones':
                            results = getCotizaciones(data);
                            break;

                        case 'buscarCliente':
                            results = buscarCliente(data);
                            break;

                        case 'getUbigeos':
                            results = getUbigeos();
                            break;

                        default:
                            var customError = error.create(
                                {
                                    name: 'UNSUPPORTED_METHOD',
                                    message: `The specified method (${method}) is not supported.`,
                                    notifyOff: false
                                }
                            );
                            throw customError;
                    }

                    // Respuesta
                    response.code = '200';
                    response.status = 'success';
                    response.method = method;
                    response.results = results;
                } catch (err) {
                    // El error se devuelve a la pagina y no llega a NetSuite: sin esto no
                    // quedaria en el registro de ejecucion
                    log.error(method, err);

                    // Respuesta
                    response.code = '400';
                    response.status = 'error';
                    response.method = method;
                    response.err = err;
                }

                // Respuesta
                scriptContext.response.setHeader('Content-Type', 'application/json');
                scriptContext.response.write(JSON.stringify(response));

                // Cerrar el bloque de esta ejecucion en el log
                objHelper.log_separador();
            }
        }

        return { onRequest };

    });
