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

        const { log, file, error, runtime, https, record, search } = N;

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
         * Revisa el digito verificador del RUC (el ultimo), con el calculo de SUNAT (modulo 11)
         *
         * Asi un numero mal escrito se detecta sin consultar apiperu.dev, que responde
         * "El RUC es incorrecto" en esos casos.
         *
         * @param {string} ruc - 11 digitos
         * @returns {boolean}
         */
        function rucValido(ruc) {
            let factores = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
            let suma = factores.reduce((s, f, i) => s + f * Number(ruc[i]), 0);
            let digito = (11 - (suma % 11)) % 10;

            return digito === Number(ruc[10]);
        }

        /**
         * Revisa que el documento sea un DNI (8 digitos) o un RUC (11, empieza en 10, 15, 17 o 20)
         *
         * La pagina ya lo valida; se repite aqui porque el servidor no confia en la pagina.
         *
         * @param {string} documento
         */
        function validarDocumento(documento) {
            let ok = /^\d{8}$/.test(documento) || (/^(10|15|17|20)\d{9}$/.test(documento) && rucValido(documento));

            if (!ok) {
                var customError = error.create(
                    {
                        name: 'INVALID_DOCUMENT',
                        message: 'Ingresa 8 digitos (DNI) u 11 (RUC valido, que empiece en 10, 15, 17 o 20).',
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
         * QUE DEVUELVE (ADR 0008)
         * - respuesta: el JSON entero de apiperu.dev, tal cual llego (o null si no hubo respuesta).
         *   No lo usa nadie: esta para revisar en el navegador que mando la API si algo falla o cambia.
         * - api: solo los campos que usa la app, con el mismo nombre que en apiperu.dev, sin
         *   espacios a los lados y sin validar. La pagina los valida y muestra lo que llego.
         *     RUC: nombre_o_razon_social, estado, condicion, direccion, ubigeo_sunat
         *     DNI: nombres, apellido_paterno, apellido_materno, nombre_completo, direccion, ubigeo_sunat
         * - distrito: el distrito de la lista PE Ubigeo de NetSuite que corresponde a ubigeo_sunat
         *   ({ id, codigo, nombre }), o null si no esta. No viene de apiperu.dev.
         * - api_error: true si la API fallo (sin token, 401, 429, 5xx, sin conexion); false si
         *   respondio, aunque no haya encontrado el documento.
         *
         * SI FALLA, LA VENTA SIGUE
         * Si la API no responde o no encuentra el documento, no se lanza error: api es null y la
         * vendedora escribe los datos a mano.
         *
         * @param {string} token
         * @param {string} documento
         * @returns {Object} { api, distrito, respuesta, api_error }
         */
        function consultarApiperu(token, documento) {
            let esRuc = documento.length === 11;
            let sinDatos = (apiError, respuesta) => ({ api: null, distrito: null, respuesta: respuesta || null, api_error: apiError });

            if (!token) {
                log.error('consultarApiperu', 'La campaña no tiene token de apiperu.dev');
                return sinDatos(true);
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
                return sinDatos(true);
            }

            let cuerpo = {};
            try {
                cuerpo = JSON.parse(respuesta.body || '{}');
            } catch (err) {
                cuerpo = { body: respuesta.body };
            }

            // Debug (sin el token)
            log.debug('consultarApiperu', { documento, code: respuesta.code, success: cuerpo.success, message: cuerpo.message });

            // 400 ("El RUC es incorrecto"), 404 o success: false es que no lo encontro; otro
            // codigo (401 token, 429 cuota, 5xx) es que la API fallo
            if (respuesta.code !== 200 || !cuerpo.success || !cuerpo.data) {
                let noEncontrado = [200, 400, 404, 422].includes(respuesta.code);
                return sinDatos(!noEncontrado, Object.assign({ http_code: respuesta.code }, cuerpo));
            }

            let texto = (v) => String(v == null ? '' : v).trim();
            let d = cuerpo.data;

            // El ubigeo puede venir como "ubigeo_sunat" o como lista [departamento, provincia, distrito]:
            // si el primero viene vacio, se toma el ultimo de la lista, que es el mismo codigo
            let ubigeoSunat = texto(d.ubigeo_sunat || (Array.isArray(d.ubigeo) ? d.ubigeo[2] : d.ubigeo));

            let api = esRuc
                ? {
                    nombre_o_razon_social: texto(d.nombre_o_razon_social),
                    estado: texto(d.estado),
                    condicion: texto(d.condicion),
                    direccion: texto(d.direccion),
                    ubigeo_sunat: ubigeoSunat
                }
                : {
                    nombres: texto(d.nombres),
                    apellido_paterno: texto(d.apellido_paterno),
                    apellido_materno: texto(d.apellido_materno),
                    nombre_completo: texto(d.nombre_completo),
                    direccion: texto(d.direccion),
                    ubigeo_sunat: ubigeoSunat
                };

            return {
                api,
                distrito: objSearch.getDataUbigeoPorCodigo(ubigeoSunat),
                respuesta: cuerpo,
                api_error: false
            };
        }

        /**
         * Busca al cliente por su RUC o DNI: primero en NetSuite y, si no esta, en apiperu.dev
         *
         * Si el cliente existe no se consulta la API: se usan sus datos de NetSuite.
         *
         * @param {Object} data - { campana_id, documento }
         * @returns {Object} { existe: true, cliente } o { existe: false, api, distrito, respuesta, api_error }
         */
        function buscarCliente(data) {
            let campana = getCampana(data);
            let documento = String(data.documento || '').trim();

            validarDocumento(documento);

            let cliente = objSearch.getDataClientePorDocumento(documento);

            // Si solo hay uno inactivo, se usa ese: la pagina avisa que al continuar se reactiva
            if (!cliente) {
                cliente = objSearch.getDataClientePorDocumento(documento, true);
            }

            if (cliente) {
                return { existe: true, cliente };
            }

            return Object.assign({ existe: false }, consultarApiperu(campana.token_apiperu, documento));
        }

        /* ----- Paso 3: crear y actualizar el cliente ----- */

        /** Valores fijos del cliente nuevo (plan.md, seccion 3). */
        const CLIENTE_FIJO = {
            subsidiaria: 3,               // PANADERIA SAN JORGE S.A.
            pais_entidad: 269,            // PE Pais entidad: Peru
            metodo_pago: 1,               // PE Metodo de pago: Deposito en cuenta
            paquete_edoc: 2,              // Paquete de documentos electronicos: PE Facturacion Electronica
            comentarios: 'Creado desde App Venta Itinerante'
        };

        /** Largo minimo de la direccion (plan.md, seccion 3: reglas de la direccion). */
        const DIRECCION_MINIMA = 8;

        /** Los correos de relleno que no son del cliente (los mismos que en la pagina). */
        const CORREOS_GENERICOS = ['clientes_sin_correo@sanjorge.com.pe', 'noemail@mitienda.pe', 'sin_correo_retenciones@sanjorge.com.pe'];

        /* Las mismas reglas que la pagina: el servidor no confia en la pagina */
        const textoValido = (v) => !/^[\s\-.]*$/.test(v || '');
        const direccionValida = (v) => textoValido(v) && String(v).trim().length >= DIRECCION_MINIMA;
        const celularValido = (v) => /^9\d{8}$/.test(v || '') && !/^(\d)\1{8}$/.test(v);
        const correoValido = (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v || '') && !CORREOS_GENERICOS.includes(String(v).toLowerCase());

        /** Lanza un error que la pagina muestra tal cual en el aviso rojo. */
        function errorParaLaPagina(name, message) {
            throw error.create({ name, message, notifyOff: true });
        }

        /**
         * Revisa el celular y el correo, con las reglas de la campaña
         *
         * @param {Object} campana
         * @param {string} celular - 9 digitos
         * @param {string} correo - vacio o un correo
         */
        function validarContacto(campana, celular, correo) {
            if (!celularValido(celular)) errorParaLaPagina('INVALID_PHONE', 'Ingresa un celular de 9 digitos que empiece en 9.');
            if (!correo && campana.correo_obligatorio) errorParaLaPagina('MISSING_EMAIL', 'El correo es obligatorio en esta campaña.');
            if (correo && !correoValido(correo)) errorParaLaPagina('INVALID_EMAIL', 'Revisa el correo.');
        }

        /**
         * Crea el cliente nuevo en NetSuite (plan.md, seccion 3, y ADR 0007)
         *
         * ANTES DE CREAR
         * - Vuelve a validar todo lo que valida la pagina (documento, nombre, direccion, distrito,
         *   celular, correo).
         * - Vuelve a buscar el documento: si el cliente ya existe, no lo duplica.
         * - Con RUC y la campaña con "Bloquear RUC", vuelve a consultar el estado y la condicion en
         *   apiperu.dev. Si la API no responde, deja crearlo: no se pudo verificar y la venta sigue.
         *
         * COMO SE CREA
         * - RUC (10 y 20): Empresa, con el nombre en "Nombre de la empresa".
         * - DNI: Persona, con nombres y apellidos por separado.
         * - Una sola direccion, de envio y facturacion predeterminada, con el ubigeo elegido.
         * - El codigo C-<documento> y lo demas lo pone NetSuite al guardar.
         *
         * @param {Object} data - { campana_id, documento, nombre, apellidos, direccion, ubigeo_id, celular, correo }
         * @returns {Object} el cliente, como lo devuelve buscarCliente: { id, codigo, nombre, ... }
         */
        function crearCliente(data) {
            let campana = getCampana(data);
            let documento = String(data.documento || '').trim();
            let esRuc = documento.length === 11;
            let nombre = String(data.nombre || '').trim();
            let apellidos = String(data.apellidos || '').trim();
            let direccion = String(data.direccion || '').trim();
            let celular = String(data.celular || '').trim();
            let correo = String(data.correo || '').trim();

            // Validar datos
            validarDocumento(documento);
            if (!textoValido(nombre)) errorParaLaPagina('INVALID_NAME', esRuc ? 'Completa la razon social del cliente.' : 'Completa los nombres del cliente.');
            if (!esRuc && !textoValido(apellidos)) errorParaLaPagina('INVALID_NAME', 'Completa los apellidos del cliente.');
            if (!direccionValida(direccion)) errorParaLaPagina('INVALID_ADDRESS', `La direccion "${direccion}" no es valida: escribe la direccion completa (calle y numero).`);
            let distrito = objSearch.getDataUbigeoPorId(data.ubigeo_id);
            if (!distrito) errorParaLaPagina('INVALID_DISTRICT', 'Elige el distrito de la lista.');
            validarContacto(campana, celular, correo);

            // No duplicar: si alguien lo creo mientras tanto, se usa ese
            let existente = objSearch.getDataClientePorDocumento(documento);
            if (existente) {
                errorParaLaPagina('CUSTOMER_EXISTS', `El cliente ${existente.codigo} ya existe en NetSuite. Vuelve a buscar el documento.`);
            }

            // Inactivo: no se crea otro (quedaria duplicado y con el codigo temporal). Se reactiva
            let inactivo = objSearch.getDataClientePorDocumento(documento, true);
            if (inactivo) {
                errorParaLaPagina('CUSTOMER_INACTIVE', `El cliente ${inactivo.codigo} esta inactivo en NetSuite. Vuelve a buscar el documento para reactivarlo.`);
            }

            // RUC bloqueado: se vuelve a consultar, no se confia en la pagina
            if (esRuc && campana.bloquear_ruc) {
                let consulta = consultarApiperu(campana.token_apiperu, documento);
                if (consulta.api && !(consulta.api.estado === 'ACTIVO' && consulta.api.condicion === 'HABIDO')) {
                    errorParaLaPagina('RUC_BLOCKED', `No se puede crear el cliente: el RUC esta ${consulta.api.estado} y ${consulta.api.condicion}, y la campaña bloquea los RUC que no estan activos y habidos.`);
                }
            }

            // "Departamento: Provincia: Distrito"
            let partes = distrito.nombre.split(':').map(t => t.trim());

            // Crear el cliente
            let cliente = record.create({ type: record.Type.CUSTOMER, isDynamic: true });

            cliente.setValue({ fieldId: 'isperson', value: esRuc ? 'F' : 'T' });
            if (esRuc) {
                cliente.setValue({ fieldId: 'companyname', value: nombre });
            } else {
                cliente.setValue({ fieldId: 'firstname', value: nombre });
                cliente.setValue({ fieldId: 'lastname', value: apellidos });
            }
            cliente.setValue({ fieldId: 'subsidiary', value: CLIENTE_FIJO.subsidiaria });

            // Localizacion peruana
            cliente.setValue({ fieldId: 'custentity_pe_document_number', value: documento });
            cliente.setValue({ fieldId: 'vatregnumber', value: documento });
            cliente.setValue({ fieldId: 'custentity_pe_legal_name', value: esRuc ? nombre : `${apellidos}, ${nombre}` });
            cliente.setValue({ fieldId: 'custentity_pe_type_of_person', value: documento.startsWith('20') ? 2 : 1 });
            cliente.setValue({ fieldId: 'custentity_pe_document_type', value: esRuc ? 4 : 2 });
            cliente.setValue({ fieldId: 'custentity_pe_entity_country', value: CLIENTE_FIJO.pais_entidad });
            cliente.setValue({ fieldId: 'custentity_pe_payment_method', value: CLIENTE_FIJO.metodo_pago });
            cliente.setValue({ fieldId: 'custentity_psg_ei_entity_edoc_standard', value: CLIENTE_FIJO.paquete_edoc });
            // Desmarcado: marcado, la localizacion vuelve a consultar la API y pisa los datos (ADR 0007)
            cliente.setValue({ fieldId: 'custentity_pe_crear_cliente_auto', value: false });

            // De la campaña
            cliente.setValue({ fieldId: 'category', value: campana.categoria_id });
            if (campana.subcategoria_id) cliente.setValue({ fieldId: 'custentity_sj_subcategoria', value: campana.subcategoria_id });
            cliente.setValue({ fieldId: 'pricelevel', value: campana.lista_precios_id });
            cliente.setValue({ fieldId: 'receivablesaccount', value: campana.cuenta_cobrar_id });
            cliente.setValue({ fieldId: 'salesrep', value: campana.vendedor_id });

            // De la tablet
            cliente.setValue({ fieldId: 'phone', value: `+51${celular}` });
            if (correo) cliente.setValue({ fieldId: 'email', value: correo });
            cliente.setValue({ fieldId: 'comments', value: CLIENTE_FIJO.comentarios });

            // La direccion: una linea de la lista, con su detalle
            cliente.selectNewLine({ sublistId: 'addressbook' });
            cliente.setCurrentSublistValue({ sublistId: 'addressbook', fieldId: 'defaultshipping', value: true });
            cliente.setCurrentSublistValue({ sublistId: 'addressbook', fieldId: 'defaultbilling', value: true });
            let dir = cliente.getCurrentSublistSubrecord({ sublistId: 'addressbook', fieldId: 'addressbookaddress' });
            dir.setValue({ fieldId: 'country', value: 'PE' });
            dir.setValue({ fieldId: 'addressee', value: esRuc ? nombre : `${nombre} ${apellidos}` });
            dir.setValue({ fieldId: 'addr1', value: direccion });
            dir.setValue({ fieldId: 'custrecord_pe_ubigeo', value: distrito.id });
            dir.setValue({ fieldId: 'custrecord_pe_cod_ubigeo', value: distrito.codigo });
            dir.setValue({ fieldId: 'custrecord_pe_departamento', value: partes[0] || '' });
            dir.setValue({ fieldId: 'city', value: partes[1] || '' });
            dir.setValue({ fieldId: 'custrecord_pe_distrito', value: partes[2] || '' });
            cliente.commitLine({ sublistId: 'addressbook' });

            let id = cliente.save();

            log.audit('crearCliente', { id, documento });

            // Se devuelve como quedo en NetSuite, igual que buscarCliente
            return objSearch.getDataClientePorDocumento(documento) || { id: String(id), documento, nombre, celular, correo };
        }

        /**
         * Actualiza el celular y el correo de un cliente que ya existe (plan.md, seccion 3)
         *
         * Solo se cambian el Telefono y el Correo electronico, y solo si cambiaron. Lo demas del
         * cliente no se toca. El dato anterior queda en las Notas del sistema.
         *
         * @param {Object} data - { campana_id, cliente_id, celular, correo }
         * @returns {Object} el cliente como quedo: { id, codigo, nombre, ... }
         */
        function actualizarCliente(data) {
            let campana = getCampana(data);
            let clienteId = String(data.cliente_id || '');
            let celular = String(data.celular || '').trim();
            let correo = String(data.correo || '').trim();

            if (!/^\d+$/.test(clienteId)) errorParaLaPagina('MISSING_PARAMETER', 'Falta el cliente.');
            validarContacto(campana, celular, correo);

            let actual = search.lookupFields({ type: 'customer', id: clienteId, columns: ['phone', 'email', 'isinactive', 'custentity_pe_document_number'] });

            let valores = {};

            // Un cliente inactivo solo se reactiva si la pagina lo pide: la vendedora ya vio el
            // aviso y lo confirmo
            if (actual.isinactive) {
                if (data.reactivar !== true) errorParaLaPagina('CUSTOMER_INACTIVE', 'El cliente esta inactivo en NetSuite. Vuelve a buscar el documento.');
                valores.isinactive = false;
            }

            if (actual.phone !== `+51${celular}`) valores.phone = `+51${celular}`;
            // Un correo vacio no borra el que tiene: solo se cambia si la vendedora escribio uno
            if (correo && actual.email !== correo) valores.email = correo;

            if (Object.keys(valores).length) {
                record.submitFields({ type: record.Type.CUSTOMER, id: clienteId, values: valores });
                log.audit('actualizarCliente', { id: clienteId, campos: Object.keys(valores) });
            }

            return objSearch.getDataClientePorDocumento(actual.custentity_pe_document_number);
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

                        case 'crearCliente':
                            results = crearCliente(data);
                            break;

                        case 'actualizarCliente':
                            results = actualizarCliente(data);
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
